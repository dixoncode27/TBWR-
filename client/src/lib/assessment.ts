// Assessment logic for The Best Wrestler Reno
// Design: High-Performance Athletic Brand — black/white/silver

export type ExperienceLevel =
  | "none"
  | "beginner"
  | "intermediate"
  | "advanced";

export type GoalType =
  | "fitness"
  | "confidence"
  | "competition"
  | "college"
  | "fun";

export type PreferredDays =
  | "mon-wed"
  | "mon-thu"
  | "saturday"
  | "any";

export interface AssessmentData {
  athleteName: string;
  age: string;
  parentName: string;
  phone: string;
  email: string;
  experience: ExperienceLevel;
  goals: GoalType;
  preferredDays: PreferredDays;
}

export interface PlacementResult {
  group: string;
  ageRange: string;
  description: string;
  schedule: string[];
  nextSteps: string[];
  followUpMessage: string;
  monthlyPrice: number;
  frequency: string;
}

export function getPlacement(data: AssessmentData): PlacementResult {
  const age = parseInt(data.age, 10);

  if (age >= 4 && age <= 8) {
    return {
      group: "Little Champs",
      ageRange: "Ages 4–8",
      monthlyPrice: 120,
      frequency: "Up to 3x per week",
      description:
        "The starting point. Young athletes build body control, learn fundamental positions, and develop the habits that carry through their entire career. Structured, purposeful, and age-appropriate.",
      schedule: ["Mon & Thu · 5:30 – 6:15 PM", "Fri Open Mat · 6:00 – 7:30 PM"],
      nextSteps: [
        "Come to your first practice — no gear required for the first visit",
        "Wear athletic clothes and bring a water bottle",
        "Coach Cody will be there to meet you and walk you through the session",
      ],
      followUpMessage: generateFollowUp(data, "Little Champs", "Monday & Thursday, 5:30–6:15 PM"),
    };
  }

  if (age >= 9 && age <= 13) {
    return {
      group: "World Team",
      ageRange: "Ages 9–13",
      monthlyPrice: 160,
      frequency: "Up to 4x per week",
      description:
        "The development years. Athletes drill real technique, compete in live training rounds, and begin building a competition mindset. This is where raw potential becomes real skill.",
      schedule: ["Mon – Thu · 6:15 – 7:45 PM", "Fri Open Mat · 6:00 – 7:30 PM"],
      nextSteps: [
        "Come to your first practice — no gear required for the first visit",
        "Wear athletic clothes and bring a water bottle",
        "Coach Cody will evaluate your starting point and get you into the right drills",
      ],
      followUpMessage: generateFollowUp(data, "World Team", "Monday–Thursday, 6:15–7:45 PM"),
    };
  }

  // 14+
  return {
    group: "Future Olympians",
    ageRange: "Ages 14+",
    monthlyPrice: 249,
    frequency: "Up to 5x per week",
    description:
      "For athletes with real goals. High-level technique, competition preparation, and the mental discipline to perform under pressure. This group trains like it matters — because it does.",
    schedule: ["Mon – Thu · 6:15 – 7:45 PM", "Fri Open Mat · 6:00 – 7:30 PM"],
    nextSteps: [
      "Come to your first practice — no gear required for the first visit",
      "Wear athletic clothes and bring a water bottle",
      "Come ready to work. This group moves at a high pace.",
    ],
    followUpMessage: generateFollowUp(data, "Future Olympians", "Monday–Thursday, 6:15–7:45 PM"),
  };
}

function generateFollowUp(
  data: AssessmentData,
  group: string,
  practiceTime: string
): string {
  return `Hey ${data.parentName}, this is Coach Cody from The Best Wrestler Reno.

I just reviewed the assessment for ${data.athleteName}.

Based on their age and experience, I'm placing them in ${group}.

Best time to come in:
${practiceTime}

No gear needed for the first visit — just show up ready to work.

Let me know if that time works. 👍🏽`;
}
