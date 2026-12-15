import { expect, test } from "vitest";
import { imageTone, scrollGeometry } from "./home-config";

test("dark foliage against bright sky uses white ink with local shading", () => {
  expect(imageTone(new Uint8ClampedArray([
    28,35,12,255, 255,255,255,255, 255,255,255,255
  ]))).toBe("dark");
});

test("bright and dark photos choose contrasting ink", () => {
  expect(imageTone(new Uint8ClampedArray([255,255,255,255]))).toBe("light");
  expect(imageTone(new Uint8ClampedArray([24,15,12,255]))).toBe("dark");
});
test("gallery starts covering only in final 30 percent", () => {
  expect(scrollGeometry(false)).toEqual({ duration:250, overlap:75 });
  expect(scrollGeometry(true)).toEqual({ duration:150, overlap:45 });
});
