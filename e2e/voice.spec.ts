import { expect, test, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";

const SHOTS = "docs/evidence/screenshots";

async function checkIn(browser: Browser, name: string, options: BrowserContextOptions = {}) {
  const context = await browser.newContext({ permissions: ["microphone", "camera"], ...options });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByLabel("Your name").fill(name);
  await page.getByRole("button", { name: /Check in/ }).click();
  await expect(page.getByTestId("connection-status")).toHaveText("Live");
  return { context, page };
}

/** Holds `key` until a free-seat prompt shows; returns false if none appeared in time. */
async function holdUntilSeat(page: Page, key: string, maxMs: number): Promise<boolean> {
  const prompt = page.getByTestId("door-prompt");
  await page.keyboard.down(key);
  const started = Date.now();
  try {
    while (Date.now() - started < maxMs) {
      if ((await prompt.getAttribute("data-prompt", { timeout: 50 }).catch(() => null)) === "seat") return true;
      await page.waitForTimeout(40);
    }
    return false;
  } finally {
    await page.keyboard.up(key);
  }
}

/** From a room's entrance: walk up to the long table, sideways if that chair is taken, and sit. */
async function sitAtLongTable(page: Page) {
  if (!(await holdUntilSeat(page, "KeyW", 4000))) {
    if (!(await holdUntilSeat(page, "KeyD", 3000))) expect(await holdUntilSeat(page, "KeyA", 5000)).toBe(true);
  }
  await page.keyboard.press("KeyE");
  await expect(page.getByTestId("meeting")).toBeVisible();
}

async function openRoom(page: Page, name: string) {
  await page.getByRole("button", { name: "Rooms" }).click();
  await page.getByRole("button", { name: /Create a room/ }).click();
  await page.getByLabel("Room name").fill(name);
  await page.getByRole("radio", { name: "💬 Just hang out" }).click();
  await page.getByRole("button", { name: "Open the room" }).click();
  await expect(page.getByTestId("place-name")).toHaveText(new RegExp(`^🔓 [123][A-F] · ${name}$`));
}

test("a room's meeting is its long table: sit to join (mic and camera only after a click), stand to leave", async ({ browser }) => {
  const olga = await checkIn(browser, "Olga Owner");
  const vic = await checkIn(browser, "Vic Visitor");

  // No call in the lobby until you sit at a table.
  await expect(olga.page.getByTestId("meeting")).toHaveCount(0);

  await openRoom(olga.page, "Seance Circle");
  await vic.page.getByRole("button", { name: "Rooms" }).click();
  await vic.page.getByRole("button", { name: "Enter Seance Circle" }).click();
  await expect(vic.page.getByTestId("place-name")).toHaveText(/Seance Circle$/);

  // Standing in the room is not being in the meeting (M20): no call controls, no presenting, just a hint.
  for (const g of [olga, vic]) {
    await expect(g.page.getByTestId("meeting-hint")).toBeVisible();
    await expect(g.page.getByTestId("meeting")).toHaveCount(0);
    await expect(g.page.getByRole("button", { name: /Ask to present|^Present$/ })).toHaveCount(0);
    await expect(g.page.getByRole("button", { name: "Unmute" })).toHaveCount(0);
  }
  await expect(vic.page.getByTestId("nametag").filter({ hasText: "Olga Owner" })).not.toHaveAttribute("data-voice");

  // Both take a seat at the long table: the meeting view opens with one tile per person.
  await olga.page.bringToFront();
  await sitAtLongTable(olga.page);
  await vic.page.bringToFront();
  await sitAtLongTable(vic.page);
  for (const g of [olga, vic]) {
    await expect(g.page.getByTestId("meeting-count")).toHaveText("2 people");
    await expect(g.page.getByTestId("meeting-tile")).toHaveCount(2);
    await expect(g.page.getByTestId("meeting-hint")).toHaveCount(0);
  }
  await expect(vic.page.getByTestId("nametag").filter({ hasText: "Olga Owner" })).toHaveAttribute("data-voice", "muted");

  // Chrome holds getUserMedia until the page has focus (real users click on a focused page).
  await olga.page.bringToFront();
  await olga.page.getByRole("button", { name: "Unmute" }).click();
  await expect(olga.page.getByRole("button", { name: "Mute" })).toBeVisible();
  await vic.page.bringToFront();
  await vic.page.getByRole("button", { name: "Unmute" }).click();
  await expect(vic.page.getByTestId("voice-status")).toContainText("1 connected", { timeout: 20_000 });
  await expect(olga.page.getByTestId("voice-status")).toContainText("1 connected", { timeout: 20_000 });

  // Audio really flows: the fake microphone's beep is measured on the receiving side.
  await expect(vic.page.getByTestId("nametag").filter({ hasText: "Olga Owner" })).toHaveAttribute("data-voice", "speaking", { timeout: 20_000 });
  await expect(olga.page.getByTestId("nametag").filter({ hasText: "Vic Visitor" })).toHaveAttribute("data-voice", "speaking", { timeout: 20_000 });

  // Mute is shown to the other guest.
  await olga.page.bringToFront();
  await olga.page.getByRole("button", { name: "Mute" }).click();
  await expect(vic.page.getByTestId("nametag").filter({ hasText: "Olga Owner" })).toHaveAttribute("data-voice", "muted");

  // Vic turns the camera on (Chromium's fake camera): Olga's tile for Vic shows video.
  await vic.page.bringToFront();
  await vic.page.getByRole("button", { name: "Start Video" }).click();
  await expect(vic.page.getByRole("button", { name: "Stop Video" })).toBeVisible();
  const vicTile = olga.page.getByTestId("meeting-tile").filter({ hasText: "Vic Visitor" });
  await expect(vicTile).toHaveAttribute("data-cam", "on", { timeout: 20_000 });
  await expect
    .poll(() => vicTile.locator("video").evaluate((v: HTMLVideoElement) => v.videoWidth), { timeout: 20_000 })
    .toBeGreaterThan(0);
  await olga.page.waitForTimeout(800);
  await olga.page.screenshot({ path: `${SHOTS}/desktop-meeting-room.png` });

  // Leave (Zoom's red button) stands up: the view closes, the hint is back, the camera and the peer connection stop.
  await vic.page.getByRole("button", { name: "Leave", exact: true }).click();
  await expect(vic.page.getByTestId("meeting")).toHaveCount(0);
  await expect(vic.page.getByTestId("meeting-hint")).toBeVisible();
  await expect(olga.page.getByTestId("meeting-count")).toHaveText("1 person");
  await expect(vicTile).toHaveCount(0);
  await expect.poll(() => vic.page.locator("audio[data-voice-peer]").count()).toBe(0);
  await expect.poll(() => vic.page.evaluate(() => document.querySelectorAll("video").length)).toBe(0);
  await vic.page.waitForTimeout(500);
  await vic.page.screenshot({ path: `${SHOTS}/desktop-room-standing.png` });
  await vic.page.getByRole("button", { name: "Leave room" }).click();
  await expect(vic.page.getByTestId("place-name")).toHaveText(/^(Grand Lobby|[23]F · .+)$/);

  await vic.context.close();
  await olga.context.close();
});

test("tables in Ghoul's Diner: sit down for a table call, stand up to leave it", async ({ browser }) => {
  const dot = await checkIn(browser, "Diner Dot");
  const pat = await checkIn(browser, "Passing Pat");
  for (const g of [dot, pat]) {
    await g.page.getByRole("button", { name: "Elevator", exact: true }).click();
    await g.page.getByRole("button", { name: /Floor 4/ }).click();
    await expect(g.page.getByTestId("place-name")).toHaveText("4F · Ghoul's Diner");
  }
  // From the elevator, south along the west aisle to the first table's chair.
  expect(await holdUntilSeat(dot.page, "KeyS", 8000)).toBe(true);
  await expect(dot.page.getByTestId("door-prompt")).toHaveText("🪑 Press E to sit down");
  await dot.page.keyboard.press("KeyE");
  await expect(dot.page.getByTestId("meeting")).toBeVisible();
  await expect(dot.page.getByTestId("meeting")).toContainText(/Table \d+ · Ghoul's Diner/);
  await expect(dot.page.getByTestId("meeting-count")).toHaveText("1 person");
  // Pat, standing in the aisle, is not part of the table's call.
  await expect(pat.page.getByTestId("meeting")).toHaveCount(0);
  await expect(pat.page.getByTestId("call-bar")).toHaveCount(0);
  await dot.page.waitForTimeout(800);
  await dot.page.screenshot({ path: `${SHOTS}/desktop-meeting-table.png` });

  // Walking (or E) stands you up.
  await dot.page.keyboard.press("KeyE");
  await expect(dot.page.getByTestId("meeting")).toHaveCount(0);
  await expect(dot.page.getByTestId("door-prompt")).toHaveAttribute("data-prompt", "seat");

  await pat.context.close();
  await dot.context.close();
});

test("the meeting is full screen like Zoom, with a chat only the people at the table see (M27)", async ({ browser }) => {
  // Three guests, two sit-downs and a re-join: longer than the default 90 s on a busy machine.
  test.slow();
  const olga = await checkIn(browser, "Olga Owner");
  const vic = await checkIn(browser, "Vic Visitor");
  const sam = await checkIn(browser, "Standing Sam");
  await openRoom(olga.page, "Chat Corner");
  for (const g of [vic, sam]) {
    await g.page.getByRole("button", { name: "Rooms" }).click();
    await g.page.getByRole("button", { name: "Enter Chat Corner" }).click();
    await expect(g.page.getByTestId("place-name")).toHaveText(/Chat Corner$/);
  }
  await sitAtLongTable(olga.page);
  await sitAtLongTable(vic.page);
  await expect(olga.page.getByTestId("meeting-count")).toHaveText("2 people");

  // Full screen, and the room chat panel is out of the way (Enter no longer jumps into it).
  const meeting = olga.page.getByTestId("meeting");
  const box = (await meeting.boundingBox())!;
  const view = olga.page.viewportSize()!;
  expect(box.x).toBe(0);
  expect(box.y).toBe(0);
  expect(box.width).toBe(view.width);
  expect(box.height).toBe(view.height);
  await expect(olga.page.getByTestId("chat")).toHaveCount(0);
  for (const label of ["Unmute", "Start Video", "Participants", "Chat", "Show the hotel", "Leave"]) {
    await expect(meeting.getByRole("button", { name: label, exact: true })).toBeVisible();
  }

  // Olga writes in the meeting chat; Vic gets an unread badge, opens the chat and answers.
  await olga.page.getByTestId("meeting-chat-toggle").click();
  const olgaInput = olga.page.getByRole("textbox", { name: "Meeting message" });
  await expect(olgaInput).toBeFocused();
  await olgaInput.fill("Welcome to the meeting 👻");
  await olgaInput.press("Enter");
  await expect(olga.page.getByTestId("meeting-chat-log")).toContainText("Welcome to the meeting 👻");
  await expect(vic.page.getByTestId("meeting-chat-unread")).toHaveText("1");
  await vic.page.getByTestId("meeting-chat-toggle").click();
  await expect(vic.page.getByTestId("meeting-chat-log")).toContainText("Olga Owner to Everyone");
  await expect(vic.page.getByTestId("meeting-chat-log")).toContainText("Welcome to the meeting 👻");
  await expect(vic.page.getByTestId("meeting-chat-unread")).toHaveCount(0);
  const vicInput = vic.page.getByRole("textbox", { name: "Meeting message" });
  // Typing W, A, S, D or E in the field writes text: Vic stays seated.
  await vicInput.pressSequentially("Thanks, see you at the desk");
  await vicInput.press("Enter");
  await expect(olga.page.getByTestId("meeting-chat-log")).toContainText("Thanks, see you at the desk");
  await vicInput.press("Escape");
  await expect(vic.page.getByTestId("meeting")).toBeVisible();
  await expect(vic.page.getByTestId("meeting-count")).toHaveText("2 people");

  // Sam stands in the same room: no meeting, nothing in the room chat, no speech bubbles.
  await sam.page.waitForTimeout(800);
  await expect(sam.page.getByTestId("meeting")).toHaveCount(0);
  await expect(sam.page.getByTestId("chat-log")).not.toContainText("Welcome to the meeting");
  await expect(sam.page.getByTestId("chat-log")).not.toContainText("see you at the desk");
  await expect(sam.page.getByTestId("bubble")).toHaveCount(0);

  await olga.page.waitForTimeout(600);
  await olga.page.screenshot({ path: `${SHOTS}/desktop-meeting-zoom-chat.png` });

  // Participants, like Zoom's sidebar.
  await olga.page.getByRole("button", { name: "Participants", exact: true }).click();
  const people = olga.page.getByTestId("meeting-participants");
  await expect(people).toContainText("Participants (2)");
  await expect(people).toContainText("Olga Owner (me)");
  await expect(people).toContainText("Vic Visitor");

  // "Hotel" folds the meeting and brings the room chat back.
  await olga.page.getByRole("button", { name: "Show the hotel" }).click();
  await expect(meeting).toHaveClass(/meeting--folded/);
  await expect(olga.page.getByTestId("chat")).toBeVisible();
  await olga.page.getByRole("button", { name: "Show meeting" }).click();
  await expect(meeting).not.toHaveClass(/meeting--folded/);

  // Like Zoom's default, the chat is only what was said while you were in: leave, sit again, it is empty.
  await vic.page.getByRole("button", { name: "Leave", exact: true }).click();
  await expect(vic.page.getByTestId("meeting")).toHaveCount(0);
  await sitAtLongTable(vic.page);
  await vic.page.getByTestId("meeting-chat-toggle").click();
  await expect(vic.page.getByTestId("meeting-chat-log")).toContainText("only seen by the people in this meeting");
  await expect(vic.page.getByTestId("meeting-chat-log")).not.toContainText("Welcome to the meeting");

  for (const g of [sam, vic, olga]) await g.context.close();
});

test("phone: the meeting fills the screen with a Zoom-style toolbar and a chat sheet (M27)", async ({ browser }) => {
  const phone = await checkIn(browser, "Pocket Polly", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await phone.page.getByRole("button", { name: "Elevator", exact: true }).click();
  await phone.page.getByRole("button", { name: /Floor 4/ }).click();
  await expect(phone.page.getByTestId("place-name")).toHaveText("4F · Ghoul's Diner");
  expect(await holdUntilSeat(phone.page, "KeyS", 8000)).toBe(true);
  await phone.page.getByTestId("door-prompt").click();
  const meeting = phone.page.getByTestId("meeting");
  await expect(meeting).toBeVisible();
  const box = (await meeting.boundingBox())!;
  expect(box.width).toBe(390);
  expect(box.height).toBe(844);
  await expect(meeting.getByRole("button", { name: "Leave", exact: true })).toBeVisible();
  await phone.page.waitForTimeout(600);
  await phone.page.screenshot({ path: `${SHOTS}/phone-meeting-zoom.png` });
  await phone.page.getByTestId("meeting-chat-toggle").click();
  const chat = phone.page.getByTestId("meeting-chat");
  const chatBox = (await chat.boundingBox())!;
  expect(chatBox.width).toBe(390);
  await phone.page.getByRole("textbox", { name: "Meeting message" }).fill("Hello from my phone 📱");
  await phone.page.getByRole("button", { name: "Send meeting message" }).click();
  await expect(phone.page.getByTestId("meeting-chat-log")).toContainText("Hello from my phone 📱");
  await phone.page.waitForTimeout(400);
  await phone.page.screenshot({ path: `${SHOTS}/phone-meeting-zoom-chat.png` });
  await phone.page.getByRole("button", { name: "Close chat" }).click();
  await phone.page.getByRole("button", { name: "Leave", exact: true }).click();
  await expect(meeting).toHaveCount(0);
  await phone.context.close();
});
