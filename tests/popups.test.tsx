// @vitest-environment jsdom
/** UI tests for the two popups (jsdom + Testing Library). The Apps Script backend is replaced by a fake fetch. */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PopupLink, PopupProvider } from "@/components/join/Popups";
import { PAGE_ROOT_ID } from "@/components/ui/Modal";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const BACKEND_URL = "https://script.google.com/macros/s/TEST-DEPLOYMENT/exec";

type Reply = { status: number; body: Record<string, unknown> };
let replies: Reply[] = [];
let requests: { url: string; init: RequestInit }[] = [];
let hold: Promise<void> | null = null;

beforeEach(() => {
  replies = [];
  requests = [];
  hold = null;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      requests.push({ url, init });
      if (hold) await hold;
      const r = replies.shift() ?? { status: 200, body: { ok: true, reference: "TG000001" } };
      return new Response(JSON.stringify(r.body), { status: r.status, headers: { "Content-Type": "application/json" } });
    }),
  );
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  document.documentElement.style.overflow = "";
});

function renderPage() {
  render(
    <PopupProvider>
      <div id={PAGE_ROOT_ID}>
        <header>
          <PopupLink kind="membership" href="/register" className="btn-primary">
            Join Community
          </PopupLink>
        </header>
        <PopupLink kind="idea" href="/submit-idea">
          Submit a Silly Idea
        </PopupLink>
        <section id="challenges">Challenges</section>
      </div>
    </PopupProvider>,
  );
  return userEvent.setup();
}

async function fillMembership(user: ReturnType<typeof userEvent.setup>) {
  const dialog = screen.getByRole("dialog");
  const q = within(dialog);
  await user.type(q.getByLabelText("Student name"), "Aarav Sharma");
  await user.type(q.getByLabelText("Age"), "12");
  await user.type(q.getByLabelText("Parent / guardian name"), "Priya Sharma");
  await user.type(q.getByLabelText("Parent / guardian email"), "priya@example.com");
  await user.type(q.getByLabelText("Phone number"), "9876543210");
  await user.type(q.getByLabelText("City"), "Pune");
  await user.selectOptions(q.getByLabelText("State / union territory"), "Maharashtra");
  await user.click(q.getByLabelText(/I am the parent or lawful guardian/));
  await user.click(q.getByLabelText(/I have read and agree/));
}

describe("Become a Member popup", () => {
  it("opens a labelled modal dialog instead of navigating, and focuses the first field", async () => {
    const user = renderPage();
    const trigger = screen.getByRole("link", { name: "Join Community" });
    expect(trigger).toHaveAttribute("href", "/register"); // no-JS fallback
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Become a Member" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(document.activeElement).toBe(within(dialog).getByLabelText("Student name"));
  });

  it("locks background scrolling and makes the page behind inert", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.getElementById(PAGE_ROOT_ID)).toHaveAttribute("inert");
  });

  it("closes with Escape and returns focus to the button that opened it", async () => {
    const user = renderPage();
    const trigger = screen.getByRole("link", { name: "Join Community" });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.getElementById(PAGE_ROOT_ID)).not.toHaveAttribute("inert");
  });

  it("closes with the close button", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps keyboard focus inside the dialog (Tab and Shift+Tab wrap around)", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    const dialog = screen.getByRole("dialog");
    const submit = within(dialog).getByRole("button", { name: "Become a Member" });
    submit.focus();
    await user.tab();
    expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Close" }));
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(submit);
    // Tabbing through the whole form never leaves the dialog.
    for (let i = 0; i < 25; i++) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it("gives every field an accessible label, including the consent checkboxes and policy links", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    const q = within(screen.getByRole("dialog"));
    for (const label of ["Student name", "Age", "Parent / guardian name", "Parent / guardian email", "Phone number", "Country code", "City", "State / union territory"]) {
      expect(q.getByLabelText(label)).toBeTruthy();
    }
    expect(q.getByLabelText(/What would you like your child to explore or achieve/)).toBeTruthy();
    expect(q.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
    expect(q.getByRole("link", { name: "Terms and Conditions" })).toHaveAttribute("href", "/terms");
  });

  it("submits, shows a loading state, then the welcome message with the membership reference", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    await fillMembership(user);
    let release!: () => void;
    hold = new Promise((r) => (release = r));
    await user.click(screen.getByRole("button", { name: "Become a Member" }));

    const busy = screen.getByRole("button", { name: "Sending registration…" });
    expect(busy).toBeDisabled();
    await act(async () => release());

    expect(await screen.findByText("Welcome to TinkerGram!")).toBeTruthy();
    expect(screen.getByText(/Your membership registration has been received/)).toBeTruthy();
    expect(screen.getByText("TG000001")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByText("Welcome to TinkerGram!"));

    const sent = JSON.parse(String(requests[0].init.body));
    expect(requests[0].url).toBe(BACKEND_URL);
    expect(requests[0].init.headers).toEqual({ "Content-Type": "text/plain;charset=utf-8" });
    expect(sent).toMatchObject({ type: "membership", studentName: "Aarav Sharma", state: "Maharashtra", confirmGuardian: true, acceptPolicies: true, website: "" });
    expect(typeof sent.fillMs).toBe("number");
    expect(sent.submissionKey).toMatch(/^[0-9a-f-]{36}$/);

    await user.click(screen.getByRole("button", { name: "Explore Challenges" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("sends only one request when the submit button is clicked repeatedly", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    await fillMembership(user);
    let release!: () => void;
    hold = new Promise((r) => (release = r));
    const button = screen.getByRole("button", { name: "Become a Member" });
    fireEvent.submit(button.closest("form")!);
    fireEvent.submit(button.closest("form")!);
    await user.click(screen.getByRole("button", { name: "Sending registration…" }));
    await act(async () => release());
    await screen.findByText("Welcome to TinkerGram!");
    expect(requests).toHaveLength(1);
  });

  it("shows server errors next to the fields and keeps what was typed", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    await fillMembership(user);
    replies.push({ status: 400, body: { ok: false, code: "INVALID", message: "Please check the highlighted fields.", fields: { age: "TinkerGram is for school students aged 6–19." } } });
    await user.click(screen.getByRole("button", { name: "Become a Member" }));
    expect(await screen.findByText("Please check the highlighted fields.")).toBeTruthy();
    const age = screen.getByLabelText("Age");
    expect(age).toHaveAttribute("aria-invalid", "true");
    expect(document.activeElement).toBe(age);
    expect(screen.getByLabelText("Student name")).toHaveValue("Aarav Sharma");
  });

  it("explains when storage is unavailable and lets the person retry with the same submission key", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    await fillMembership(user);
    replies.push({ status: 503, body: { ok: false, code: "STORAGE_UNAVAILABLE", message: "We couldn't save your registration right now." } });
    await user.click(screen.getByRole("button", { name: "Become a Member" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't save your registration right now.");
    await user.click(screen.getByRole("button", { name: "Become a Member" }));
    await screen.findByText("Welcome to TinkerGram!");
    const keys = requests.map((r) => JSON.parse(String(r.init.body)).submissionKey);
    expect(keys[0]).toBe(keys[1]);
  });

  it("shows a network error if the server can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("offline"))));
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Join Community" }));
    await fillMembership(user);
    await user.click(screen.getByRole("button", { name: "Become a Member" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/couldn't reach the server/);
  });
});

async function fillIdea(user: ReturnType<typeof userEvent.setup>, q: ReturnType<typeof within>) {
  await user.type(q.getByLabelText("Student name"), "Meera Iyer");
  await user.type(q.getByLabelText("Age"), "10");
  await user.type(q.getByLabelText("Parent / guardian email"), "parent@example.com");
  await user.type(q.getByLabelText("Idea title"), "Singing umbrella");
  await user.type(q.getByLabelText("Tell us about your idea"), "It plays a song when raindrops land on it.");
  await user.click(q.getByLabelText(/My parent or guardian knows/));
}

describe("Submit a Silly Idea popup", () => {
  const png = () => new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])], "sketch.png", { type: "image/png" });
  const fileInput = () => screen.getByRole("dialog").querySelector<HTMLInputElement>('input[type="file"]')!;

  it("opens with the heading and supporting text", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Submit a Silly Idea" }));
    const dialog = screen.getByRole("dialog", { name: "Got a Silly Idea?" });
    expect(dialog).toHaveAccessibleDescription("Every great innovation starts with an idea. Share yours with TinkerGram!");
  });

  it("shows the chosen file with a preview and lets it be replaced or removed", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Submit a Silly Idea" }));
    await user.upload(fileInput(), png());
    expect(screen.getByText("sketch.png")).toBeTruthy();
    expect(screen.getByAltText("Preview of your chosen image")).toHaveAttribute("src", "blob:preview");

    await user.upload(fileInput(), new File(["%PDF-1.7 test"], "plan.pdf", { type: "application/pdf" }));
    expect(screen.getByText("plan.pdf")).toBeTruthy();
    expect(screen.queryByText("sketch.png")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Remove plan.pdf" }));
    expect(screen.queryByText("plan.pdf")).toBeNull();
    expect(screen.getByRole("button", { name: /Upload your idea.*Choose a file/ })).toBeTruthy();
  });

  it("rejects unsupported types and files over 10 MB before uploading", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Submit a Silly Idea" }));
    fireEvent.change(fileInput(), { target: { files: [new File(["GIF89a"], "funny.gif", { type: "image/gif" })] } });
    expect(await screen.findByText("Please choose a JPG, PNG or WEBP image, a PDF or a Word (DOCX) document.")).toBeTruthy();

    const big = new File([new Uint8Array(10 * 1024 * 1024 + 1)], "huge.png", { type: "image/png" });
    fireEvent.change(fileInput(), { target: { files: [big] } });
    expect(await screen.findByText(/The limit is 10.0 MB/)).toBeTruthy();
    expect(screen.queryByText("huge.png")).toBeNull();
  });

  it("submits the idea with its file (base64) to the backend and shows the success message", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Submit a Silly Idea" }));
    const q = within(screen.getByRole("dialog"));
    await user.type(q.getByLabelText("Student name"), "Meera Iyer");
    await user.type(q.getByLabelText("Age"), "10");
    await user.type(q.getByLabelText("Parent / guardian email"), "parent@example.com");
    await user.type(q.getByLabelText("Idea title"), "Singing umbrella");
    await user.type(q.getByLabelText("Tell us about your idea"), "It plays a song when raindrops land on it.");
    await user.upload(fileInput(), png());
    await user.click(q.getByLabelText(/My parent or guardian knows/));
    replies.push({ status: 200, body: { ok: true, reference: "SI-2026-00001" } });
    await user.click(q.getByRole("button", { name: "Submit my idea" }));

    expect(await screen.findByText("Your idea has landed at TinkerGram!")).toBeTruthy();
    expect(screen.getByText(/no idea is too silly to explore/)).toBeTruthy();
    expect(screen.getByText("SI-2026-00001")).toBeTruthy();

    const body = JSON.parse(String(requests[0].init.body));
    expect(requests[0].url).toBe(BACKEND_URL);
    expect(body).toMatchObject({ type: "idea", ideaTitle: "Singing umbrella", guardianConsent: true });
    expect(body.file.name).toBe("sketch.png");
    expect(Buffer.from(body.file.base64, "base64")).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]));
  });

  it("shows a clear message when Google Drive is unavailable", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Submit a Silly Idea" }));
    const q = within(screen.getByRole("dialog"));
    await fillIdea(user, q);
    replies.push({ status: 200, body: { ok: false, code: "DRIVE_UNAVAILABLE", message: "We couldn't upload your file right now, so your idea hasn't been submitted yet." } });
    await user.click(q.getByRole("button", { name: "Submit my idea" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("hasn't been submitted yet");
    expect(screen.queryByText("Your idea has landed at TinkerGram!")).toBeNull();
  });

  it("checks the form in the browser first and sends nothing while fields are invalid", async () => {
    const user = renderPage();
    await user.click(screen.getByRole("link", { name: "Submit a Silly Idea" }));
    const q = within(screen.getByRole("dialog"));
    await user.type(q.getByLabelText("Student name"), "Meera Iyer");
    await user.click(q.getByRole("button", { name: "Submit my idea" }));
    expect(await screen.findByText("Please check the highlighted fields.")).toBeTruthy();
    expect(q.getByLabelText("Idea title")).toHaveAttribute("aria-invalid", "true");
    expect(requests).toHaveLength(0);
  });
});
