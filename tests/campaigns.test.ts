import { test, expect } from "vitest";
import { createCampaign,listCampaigns,createCharacter,listCharacters,createSession,listSessions } from "@/lib/data/campaigns";
test("Ф1.1: створена кампанія є у списку",async()=>{const c=await createCampaign("Тестова"); expect(await listCampaigns()).toContainEqual(c)});
test("Ф1.2: порожня назва відхилена",async()=>{await expect(createCampaign(" ")).rejects.toThrow("Введіть назву")});
test("Ф3.1: персонаж належить кампанії",async()=>{const c=await createCharacter("1","Міра");expect(await listCharacters("1")).toContainEqual(c)});
test("Ф5.1: сесія доступна в історії",async()=>{const s=await createSession("1","Подорож","Запис");expect(await listSessions("1")).toContainEqual(s)});
