import { describe, expect, it } from "vitest";
import {
  hasQualification,
  minutesBetween,
  parseTimeToMinutes,
  rankReplacementOperators
} from "../server/schedulingRules.mjs";

describe("scheduling rules", () => {
  it("parses HH:mm values into minutes", () => {
    expect(parseTimeToMinutes("14:30")).toBe(870);
  });

  it("handles trips that cross midnight", () => {
    expect(minutesBetween("23:30", "01:00")).toBe(90);
  });

  it("matches required vehicle qualifications", () => {
    const operator = { qualifications: ["40ft", "BRT"] };
    const trip = { requiredQualification: "BRT" };

    expect(hasQualification(operator, trip)).toBe(true);
  });

  it("ranks qualified replacement operators first", () => {
    const trip = {
      requiredQualification: "BRT",
      startTime: "15:00",
      endTime: "18:00"
    };
    const operators = [
      {
        id: 1,
        name: "Low match",
        qualifications: ["40ft"],
        status: "Available",
        shiftEnd: "12:00",
        hoursToday: 3,
        overtimeRisk: 0.1
      },
      {
        id: 2,
        name: "Best match",
        qualifications: ["BRT"],
        status: "Available",
        shiftEnd: "04:00",
        hoursToday: 4,
        overtimeRisk: 0.1
      }
    ];

    expect(rankReplacementOperators(operators, trip)[0].name).toBe("Best match");
  });
});