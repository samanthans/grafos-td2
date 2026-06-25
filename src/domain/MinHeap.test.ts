import { describe, expect, it } from "vitest";
import { MinHeap } from "./MinHeap";

describe("MinHeap", () => {
  it("extracts values by ascending priority", () => {
    const heap = new MinHeap<string>();
    heap.insert("third", 30);
    heap.insert("first", 10);
    heap.insert("second", 20);

    expect(heap.extractMin()?.value).toBe("first");
    expect(heap.extractMin()?.value).toBe("second");
    expect(heap.extractMin()?.value).toBe("third");
    expect(heap.extractMin()).toBeUndefined();
  });
});
