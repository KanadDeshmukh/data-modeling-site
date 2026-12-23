import { expect, it } from "vitest";
import { checkKey } from "./keys";

const results = (key: Parameters<typeof checkKey>[0]) => checkKey(key).map((c) => c.ok);

it("only the made-up number passes every test", () => {
  expect(results("name")).toEqual([false, true, true]);
  expect(results("phone")).toEqual([true, false, false]);
  expect(results("both")).toEqual([true, false, true]);
  expect(results("id")).toEqual([true, true, true]);
  expect(results(null)).toEqual([false, false, false]);
});
