import { strict as assert } from "node:assert";
import { test } from "node:test";

import { buildAgentText, transcribedIndexes, type BinderAttachment } from "./attachments.js";

const file = (name: string, type: string, transcript?: string): BinderAttachment => ({
  id: name,
  url: `https://assets.example.com/${name}`,
  name,
  type,
  size: 1,
  ...(transcript === undefined ? {} : { transcript }),
});

const voice = file("voice.m4a", "audio/mp4", " What is on my list today? ");
const photo = file("photo.png", "image/png");

test("gives the agent the words of a voice message", () => {
  assert.equal(buildAgentText("", [voice]), "[voice message] What is on my list today?");
});

test("keeps typed text ahead of the transcript", () => {
  assert.equal(
    buildAgentText("please answer", [voice]),
    "please answer [voice message] What is on my list today?",
  );
});

test("falls back to the attachment note without a usable transcript", () => {
  for (const transcript of [undefined, "  "]) {
    assert.equal(
      buildAgentText("", [file("voice.m4a", "audio/mp4", transcript)]),
      "[attachment: voice.m4a (audio/mp4)]",
    );
  }
});

test("leaves images and documents as they were", () => {
  assert.equal(buildAgentText("", [photo, photo]), "[2 attachments: photo.png (image/png), photo.png (image/png)]");
  assert.equal(buildAgentText("look", [photo]), "look");
  assert.equal(
    buildAgentText("read", [file("a.pdf", "application/pdf")]),
    "read [attachment: a.pdf (application/pdf) https://assets.example.com/a.pdf]",
  );
});

test("marks only transcribed media, by position", () => {
  assert.deepEqual(transcribedIndexes([photo, voice]), [1]);
  assert.deepEqual(transcribedIndexes([photo]), []);
});
