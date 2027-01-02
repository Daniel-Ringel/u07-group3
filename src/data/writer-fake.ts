import type { Writer } from "../domain/ports";

export const writerFake: Writer = {
  async write() {
    return "Det här är en exempeltext för ditt år i kod.";
  },
};
