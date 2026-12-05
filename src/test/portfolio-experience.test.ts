import { describe, expect, it } from "vitest";
import {
  additionalStaffExperience,
  extras,
  profile,
  projects,
  servers,
  stats,
} from "@/lib/portfolio-data";
import { buildSystemPrompt } from "@/lib/ash-prompt";

describe("Confirmed experience", () => {
  it.each([
    { server: "Lock Down Jay", position: "Manager", members: "51", tier: "lead" },
    { server: "BountySmp", position: "Manager", members: "40", tier: "lead" },
  ])("includes $server with its confirmed Manager role and member count", (entry) => {
    expect(servers.filter((server) => server.server === entry.server)).toEqual([entry]);
    expect(buildSystemPrompt()).toContain(
      `- ${entry.server}: Manager (${entry.members} members)`,
    );
  });
  it("updates Team Rangers to 40 members without duplicating its Founder role", () => {
    expect(servers.filter((server) => server.server === "Team Rangers")).toEqual([
      { server: "Team Rangers", position: "Founder", members: "40", tier: "owner" },
    ]);
    expect(buildSystemPrompt()).toContain("- Team Rangers: Founder (40 members)");
  });
  it("keeps Team Rangers project membership consistent with its server entry", () => {
    expect(projects.find((project) => project.name === "Team Rangers")?.meta).toBe(
      "Founder · 40 members",
    );
  });
  it("counts all nine listed server roles as featured staff roles", () => {
    expect(servers).toHaveLength(9);
    expect(stats.find((stat) => stat.label === "Featured staff roles")?.value).toBe(9);
  });
  it.each([400, 90, 45])(
    "includes the %i-member server in the portfolio and AI context",
    (members) => {
      expect(additionalStaffExperience).toContain(members);
      expect(buildSystemPrompt()).toContain(`Staffed a ${members}-member server`);
    },
  );
  it("keeps two owned Discord servers", () => {
    expect(stats.find((stat) => stat.label === "Discord servers owned")?.value).toBe(2);
  });
  it("lists the 1,500-member eSports staff role and counts it as featured", () => {
    expect(servers).toContainEqual({
      server: "eSports",
      position: "Staff Member",
      members: "1,500",
      tier: "staff",
    });
    expect(buildSystemPrompt()).toContain("- eSports: Staff Member (1,500 members)");
    expect(stats.find((stat) => stat.label === "Featured staff roles")?.value).toBe(
      servers.length,
    );
  });
  it("shows Bedrock Edition as the Minecraft platform", () => {
    expect(profile.minecraftPlatform).toBe("Bedrock Edition");
    expect(extras).toContain("Minecraft: Bedrock Edition player");
    expect(buildSystemPrompt()).toContain(
      "Minecraft platform: Bedrock Edition — not Java Edition.",
    );
  });
});
