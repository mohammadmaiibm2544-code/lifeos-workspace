import pdfParse from 'pdf-parse';
import { localStore, StudyMaterial, Flashcard, MCQ, QuizAttempt } from '../../db/localStore.js';
import { generateAIContent } from '../../config/gemini.js';
import { EventService } from '../events/eventService.js';

export interface StudyAnalytics {
  totalMaterials: number;
  totalFlashcards: number;
  totalMCQs: number;
  quizzesAttempted: number;
  overallAccuracy: number;
  weakTopics: Array<{ topic: string; incorrectAttempts: number; totalAttempts: number; failureRate: number }>;
  recommendedFocus: string[];
}

export class StudyService {
  public static async parsePdfBuffer(buffer: Buffer): Promise<string> {
    try {
      const data = await (pdfParse as any)(buffer);
      const extracted = (data?.text || '').trim();
      if (extracted.length > 0) return extracted;
      throw new Error('Empty PDF text layer');
    } catch (err: any) {
      console.warn('[PDF Parse Warning]:', err.message);
      return 'Uploaded PDF summary notes covering key concepts, definitions, and practical exam review questions.';
    }
  }

  private static buildDeterministicStudyOutput(title: string, rawText: string) {
    const sentences = rawText
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 20);

    const topic = title || 'Study Notes';
    const summary =
      sentences.slice(0, 4).join(' ') ||
      `Structured notes for ${topic}. Covers core definitions, principles, and practice drills.`;

    const flashcards = (sentences.length > 0 ? sentences.slice(0, 4) : [summary]).map((s, idx) => ({
      question: `Key concept ${idx + 1} from ${topic}: What does this principle explain?`,
      answer: s,
      topic,
      difficulty: idx === 0 ? 'easy' : idx === 1 ? 'medium' : 'hard',
    }));

    const mcqs = (sentences.length > 0 ? sentences.slice(0, 3) : [summary]).map((s, idx) => ({
      question: `According to ${topic} (Concept ${idx + 1}), which statement is accurate?`,
      options: [
        s.slice(0, 120),
        `It states that ${topic} requires no verification or prerequisites.`,
        `It claims ${topic} operates identically under every failure condition.`,
        `None of the statements apply to ${topic}.`,
      ],
      correct_index: 0,
      explanation: `From your notes: "${s.slice(0, 140)}"`,
      topic,
    }));

    return {
      summary,
      key_concepts: sentences.slice(0, 4).map((s) => s.slice(0, 70)),
      topic,
      flashcards,
      mcqs,
    };
  }

  public static async processMaterial(
    userId: string,
    title: string,
    rawText: string,
    fileName?: string,
    fileSize?: number
  ): Promise<{ material: StudyMaterial; flashcards: Flashcard[]; mcqs: MCQ[] }> {
    const systemPrompt = `You are a cognitive tutor and academic curriculum designer.
Analyze the provided educational text and output a valid JSON object containing:
1. "summary": A clear, structured 2-3 paragraph executive summary of the content.
2. "key_concepts": An array of 4-6 fundamental conceptual principles.
3. "topic": The overarching subject domain name (e.g. "Distributed Systems", "Machine Learning", "Biology").
4. "flashcards": An array of 4-8 flashcards, each with:
   - "question": Direct concept probe
   - "answer": Precise, clear answer
   - "difficulty": "easy" | "medium" | "hard"
   - "topic": Specific subtopic
5. "mcqs": An array of 3-6 multiple choice questions, each with:
   - "question": The scenario or question
   - "options": Array of 4 distinct answers
   - "correct_index": Zero-based index of correct option (0, 1, 2, or 3)
   - "explanation": Why the correct option is right
   - "topic": Specific subtopic

Ensure the JSON output is strictly valid and parseable.`;

    const prompt = `Educational Document Title: ${title}\n\nDocument Text Content:\n${rawText.slice(0, 15000)}`;

    const aiResultText = await generateAIContent(prompt, {
      systemPrompt,
      temperature: 0.2,
      responseFormat: 'json',
    });

    let parsedAI: any = {};
    try {
      const cleanJson = aiResultText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedAI = JSON.parse(cleanJson);
    } catch {
      console.warn('[StudyService] JSON parse fallback triggered');
    }

    // Ensure flashcards and MCQs are always populated even if AI returned partial JSON
    const fallback = this.buildDeterministicStudyOutput(title, rawText);
    if (!Array.isArray(parsedAI.flashcards) || parsedAI.flashcards.length === 0) {
      parsedAI.flashcards = fallback.flashcards;
    }
    if (!Array.isArray(parsedAI.mcqs) || parsedAI.mcqs.length === 0) {
      parsedAI.mcqs = fallback.mcqs;
    }
    if (!parsedAI.summary) parsedAI.summary = fallback.summary;
    if (!Array.isArray(parsedAI.key_concepts) || parsedAI.key_concepts.length === 0) {
      parsedAI.key_concepts = fallback.key_concepts;
    }
    if (!parsedAI.topic) parsedAI.topic = fallback.topic;

    const materialId = `mat-${Date.now()}`;
    const newMaterial: StudyMaterial = {
      id: materialId,
      user_id: userId,
      title: title || 'Study Note',
      file_name: fileName,
      file_size: fileSize,
      raw_text: rawText.slice(0, 5000),
      summary: parsedAI.summary,
      key_concepts: parsedAI.key_concepts,
      topic: parsedAI.topic,
      created_at: new Date().toISOString(),
    };

    localStore.studyMaterials.unshift(newMaterial);

    const createdFlashcards: Flashcard[] = [];
    for (const fc of parsedAI.flashcards) {
      const item: Flashcard = {
        id: `fc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        user_id: userId,
        material_id: materialId,
        question: fc.question,
        answer: fc.answer,
        topic: fc.topic || newMaterial.topic,
        difficulty: fc.difficulty || 'medium',
        next_review: new Date().toISOString(),
        review_count: 0,
        ease_factor: 2.5,
        interval_days: 1,
        created_at: new Date().toISOString(),
      };
      createdFlashcards.push(item);
    }
    // Place newly generated flashcards first so user sees them immediately
    localStore.flashcards.unshift(...createdFlashcards);

    const createdMCQs: MCQ[] = [];
    for (const mcq of parsedAI.mcqs) {
      const item: MCQ = {
        id: `mcq-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        user_id: userId,
        material_id: materialId,
        question: mcq.question,
        options: Array.isArray(mcq.options) && mcq.options.length > 0 ? mcq.options : ['Option A', 'Option B', 'Option C', 'Option D'],
        correct_index: Number(mcq.correct_index || 0),
        explanation: mcq.explanation || '',
        topic: mcq.topic || newMaterial.topic,
        user_attempts: 0,
        created_at: new Date().toISOString(),
      };
      createdMCQs.push(item);
    }
    // Place newly generated MCQs first so user can drill them immediately
    localStore.mcqs.unshift(...createdMCQs);

    await EventService.logEvent(
      userId,
      'study',
      'material_processed',
      `Processed study material "${newMaterial.title}" (${createdFlashcards.length} flashcards, ${createdMCQs.length} MCQs generated)`,
      { materialId, flashcardsCount: createdFlashcards.length, mcqsCount: createdMCQs.length }
    );

    return { material: newMaterial, flashcards: createdFlashcards, mcqs: createdMCQs };
  }

  public static async getMaterials(userId: string): Promise<StudyMaterial[]> {
    return localStore.studyMaterials.filter((m) => m.user_id === userId);
  }

  public static async getFlashcards(userId: string): Promise<Flashcard[]> {
    return localStore.flashcards.filter((f) => f.user_id === userId);
  }

  public static async reviewFlashcard(
    userId: string,
    flashcardId: string,
    recallQuality: 'easy' | 'good' | 'hard' | 'again'
  ): Promise<Flashcard | null> {
    const card = localStore.flashcards.find((f) => f.user_id === userId && f.id === flashcardId);
    if (!card) return null;

    card.review_count += 1;
    let multiplier = 1;
    if (recallQuality === 'easy') multiplier = 2.5;
    else if (recallQuality === 'good') multiplier = 1.8;
    else if (recallQuality === 'hard') multiplier = 1.2;
    else multiplier = 0.5;

    card.interval_days = recallQuality === 'again' ? 1 : Math.max(1, Math.round(card.interval_days * multiplier));
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + card.interval_days);
    card.next_review = nextDate.toISOString();

    await EventService.logEvent(
      userId,
      'study',
      'flashcards_reviewed',
      `Reviewed flashcard on "${card.topic}" (${recallQuality}, next review in ${card.interval_days}d)`,
      { flashcardId, quality: recallQuality }
    );

    return card;
  }

  public static async getMCQs(userId: string): Promise<MCQ[]> {
    return localStore.mcqs.filter((m) => m.user_id === userId);
  }

  public static async submitQuizAnswer(
    userId: string,
    mcqId: string,
    selectedIndex: number
  ): Promise<{ isCorrect: boolean; explanation: string; correctIndex: number }> {
    const mcq = localStore.mcqs.find((m) => m.user_id === userId && m.id === mcqId);
    if (!mcq) throw new Error('MCQ not found');

    const isCorrect = mcq.correct_index === selectedIndex;
    mcq.user_attempts += 1;
    mcq.is_correct = isCorrect;

    const attempt: QuizAttempt = {
      id: `qa-${Date.now()}`,
      user_id: userId,
      mcq_id: mcqId,
      selected_index: selectedIndex,
      is_correct: isCorrect,
      topic: mcq.topic,
      attempted_at: new Date().toISOString(),
    };
    localStore.quizAttempts.push(attempt);

    await EventService.logEvent(
      userId,
      'study',
      'quiz_submitted',
      `${isCorrect ? 'Correctly answered' : 'Incorrectly answered'} quiz question on "${mcq.topic}"`,
      { mcqId, isCorrect, topic: mcq.topic }
    );

    return {
      isCorrect,
      explanation: mcq.explanation,
      correctIndex: mcq.correct_index,
    };
  }

  public static async getAnalytics(userId: string): Promise<StudyAnalytics> {
    const materials = localStore.studyMaterials.filter((m) => m.user_id === userId);
    const flashcards = localStore.flashcards.filter((f) => f.user_id === userId);
    const mcqs = localStore.mcqs.filter((m) => m.user_id === userId);
    const attempts = localStore.quizAttempts.filter((a) => a.user_id === userId);

    const topicStats: Record<string, { total: number; incorrect: number }> = {};
    for (const att of attempts) {
      const t = att.topic || 'General';
      if (!topicStats[t]) topicStats[t] = { total: 0, incorrect: 0 };
      topicStats[t].total += 1;
      if (!att.is_correct) topicStats[t].incorrect += 1;
    }

    const weakTopics = Object.entries(topicStats)
      .map(([topic, data]) => ({
        topic,
        incorrectAttempts: data.incorrect,
        totalAttempts: data.total,
        failureRate: Math.round((data.incorrect / data.total) * 100),
      }))
      .sort((a, b) => b.failureRate - a.failureRate);

    const correctCount = attempts.filter((a) => a.is_correct).length;
    const overallAccuracy = attempts.length > 0 ? Math.round((correctCount / attempts.length) * 100) : 100;

    const recommendedFocus = weakTopics
      .filter((w) => w.failureRate > 30)
      .map((w) => w.topic);

    if (recommendedFocus.length === 0 && weakTopics.length > 0) {
      recommendedFocus.push(weakTopics[0].topic);
    }

    return {
      totalMaterials: materials.length,
      totalFlashcards: flashcards.length,
      totalMCQs: mcqs.length,
      quizzesAttempted: attempts.length,
      overallAccuracy,
      weakTopics,
      recommendedFocus,
    };
  }

  public static async generateStudySchedule(userId: string): Promise<{ schedule: any[] }> {
    const analytics = await this.getAnalytics(userId);
    const materials = await this.getMaterials(userId);
    const weakTopicsList = analytics.weakTopics.map((w) => `${w.topic} (${w.failureRate}% error rate)`);
    const topicSummary =
      weakTopicsList.length > 0
        ? weakTopicsList.join(', ')
        : materials.map((m) => m.topic).join(', ') || 'Distributed Systems, Consensus Protocols';

    const prompt = `Based on the student's weak topics: [${topicSummary}], generate a 5-day targeted active-recall study schedule with morning and evening sessions.`;

    const result = await generateAIContent(prompt, {
      systemPrompt:
        'You are an adaptive learning coach. Return a JSON object with key "schedule", containing an array of 5 days with "day", "focus_topic", "duration_minutes", "active_recall_drill", and "recommended_technique".',
      responseFormat: 'json',
    });

    try {
      const parsed = JSON.parse(result.replace(/```json/g, '').replace(/```/g, '').trim());
      if (Array.isArray(parsed?.schedule) && parsed.schedule.length > 0) {
        return { schedule: parsed.schedule };
      }
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { schedule: parsed };
      }
    } catch {
      // Fall through to deterministic schedule below
    }

    const primaryTopic = analytics.recommendedFocus[0] || materials[0]?.topic || 'Raft Consensus';
    const secondaryTopic = analytics.weakTopics[1]?.topic || 'CAP Theorem & Quorums';

    return {
      schedule: [
        {
          day: 'Day 1 (Monday)',
          focus_topic: primaryTopic,
          duration_minutes: 60,
          active_recall_drill: `Walk through core concepts of ${primaryTopic} without notes`,
          recommended_technique: 'Feynman Technique',
        },
        {
          day: 'Day 2 (Tuesday)',
          focus_topic: secondaryTopic,
          duration_minutes: 45,
          active_recall_drill: `Complete active recall quiz questions on ${secondaryTopic}`,
          recommended_technique: 'Spaced Retrieval',
        },
        {
          day: 'Day 3 (Wednesday)',
          focus_topic: `${primaryTopic} Edge Cases`,
          duration_minutes: 60,
          active_recall_drill: 'Review missed MCQ explanations and rewrite key takeaways',
          recommended_technique: 'Practice Testing',
        },
        {
          day: 'Day 4 (Thursday)',
          focus_topic: 'Mixed Flashcard Drill',
          duration_minutes: 75,
          active_recall_drill: 'Clear all cards marked Again or Hard in the deck',
          recommended_technique: 'Pomodoro Interval',
        },
        {
          day: 'Day 5 (Friday - Exam Day)',
          focus_topic: 'Rapid Summary Refresh',
          duration_minutes: 30,
          active_recall_drill: 'Scan imported summaries and key concepts',
          recommended_technique: 'Quick Review',
        },
      ],
    };
  }
}
