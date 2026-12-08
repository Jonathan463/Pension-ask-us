import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AnswerPanel } from "../components/AnswerPanel";

describe("AnswerPanel", () => {
  it("renders the answer body, the top article, and an email link", () => {
    render(
      <AnswerPanel
        answer={{
          question: "How much do I contribute?",
          answer: "Based on 2 relevant articles:\n- ...",
          sources: [
            {
              title: "What are pension contributions?",
              url: "https://e/ka-1",
              score: 0.91,
            },
            { title: "Earnings Cap", url: "https://e/ka-2", score: 0.7 },
          ],
          top_source: {
            title: "What are pension contributions?",
            url: "https://e/ka-1",
            score: 0.91,
          },
        }}
      />,
    );

    expect(screen.getByText(/Based on 2 relevant articles/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /most relevant article/i })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /what are pension contributions/i }),
    ).toHaveAttribute("href", "https://e/ka-1");
    expect(screen.getByText("0.91")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /share answer by email/i }),
    ).toHaveAttribute("href", expect.stringContaining("mailto:?"));
    const email = new URL(screen.getByRole("link", {name: /share answer by email/i}).getAttribute("href")!);
    expect(email.searchParams.get("body")).toContain("Based on 2 relevant articles:");
    expect(email.searchParams.get("body")).toContain("https://e/ka-1");
    expect(email.searchParams.get("body")).toContain("https://e/ka-2");
  });

  it("falls back to sources[0] when top_source is missing", () => {
    render(
      <AnswerPanel
        answer={{
          question: "anything?",
          answer: "...",
          sources: [
            { title: "Only one", url: "https://e/only", score: 0.5 },
          ],
        }}
      />,
    );
    expect(
      screen.getByRole("link", { name: /only one/i }),
    ).toHaveAttribute("href", "https://e/only");
  });

  it("omits the share form when there is no source at all", () => {
    render(
      <AnswerPanel
        answer={{
          question: "anything?",
          answer: "I don't know.",
          sources: [],
        }}
      />,
    );
    expect(
      screen.queryByRole("form", { name: /share the top article/i }),
    ).not.toBeInTheDocument();
  });
});


describe("Answer generation status", () => {
  it("clearly identifies source-text fallback", () => {
    render(<AnswerPanel answer={{ question: "question", answer: "Source evidence", sources: [], generation_mode: "fallback" }} />);
    expect(screen.getByRole("status")).toHaveTextContent("The AI explanation could not be used");
  });
  it("identifies model-generated explanation", () => {
    render(<AnswerPanel answer={{ question: "question", answer: "Explanation", sources: [], generation_mode: "model" }} />);
    expect(screen.getByText(/AI-explained answer/)).toBeInTheDocument();
  });
});


describe("Linked evidence tables", () => {
  it("renders dated table rows and includes all evidence in the email", () => {
    render(<AnswerPanel answer={{question:"My annual pay is £30000", answer:"Use the table below.", generation_mode:"model", selected_rate:"8.3%",
      sources:[{title:"FAQ",url:"https://example.test/faq",score:0.9},{title:"Rates",url:"https://example.test/rates",score:0.8}],
      evidence_tables:[{title:"Member rates",source_url:"https://example.test/rates",effective_from:"2026-04-01",headers:["Pay","Rate"],rows:[["£28,855 to £35,155","8.3%"]]}]}} />);
    expect(screen.getByRole("table")).toHaveTextContent("2026-04-01");
    expect(screen.getByRole("cell", {name:"8.3%"})).toBeInTheDocument();
    const email = new URL(screen.getByRole("link", {name:/share answer by email/i}).getAttribute("href")!);
    expect(email.searchParams.get("body")).toContain("8.3%");
    expect(email.searchParams.get("body")).toContain("https://example.test/rates");
    expect(email.searchParams.get("body")).toContain("https://example.test/faq");
  });
});

it("does not display or email a claim about a missing table from an older backend", () => {
  render(<AnswerPanel answer={{
    question: "Can I claim my pension after resigning?",
    answer: "The table below shows your eligibility.",
    generation_mode: "model",
    evidence_tables: [],
    sources: [{title: "Refund conditions", url: "https://example.test/refund", score: .8}],
  }} />);
  expect(screen.queryByText("The table below shows your eligibility.")).not.toBeInTheDocument();
  expect(screen.getByText(/reliable answer/)).toBeInTheDocument();
  expect(screen.queryByText(/AI-explained answer/)).not.toBeInTheDocument();
  const href = screen.getByRole("link", {name: /share answer by email/i}).getAttribute("href")!;
  expect(decodeURIComponent(href)).not.toContain("The table below");
});

it.each(["Refer to Table 1.", "These tables show eligibility.", "This tabular summary applies."])(
  "suppresses every unsupported reference: %s", (text) => {
    render(<AnswerPanel answer={{question:"Question", answer:text, sources:[], generation_mode:"model"}} />);
    expect(screen.queryByText(text)).not.toBeInTheDocument();
    expect(screen.getByText(/reliable answer/)).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

it("does not count an empty evidence object as a displayed table", () => {
  render(<AnswerPanel answer={{question:"Question", answer:"Refer to Table 1.", sources:[],
    selected_rate:"5%", evidence_tables:[{title:"Rates", headers:["Pay","Rate"], rows:[], source_url:"https://e"}]}} />);
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
  expect(screen.queryByText(/Matching member contribution rate/)).not.toBeInTheDocument();
  expect(screen.queryByText("Refer to Table 1.")).not.toBeInTheDocument();
});

it("shows numeric rejection accurately while retaining tables and email disclosure", () => {
  render(<AnswerPanel answer={{question:"My annual pensionable pay is £30000",answer:"Source evidence.",
    generation_mode:"fallback",fallback_reason:"unsupported_number",selected_rate:"8.3%",
    sources:[{title:"Rates",url:"https://example.test/rates",score:.9}],
    evidence_tables:[{title:"Member rates",headers:["Pay","Rate"],rows:[["£28,855 to £35,155","8.3%"]],effective_from:"2026-04-01",source_url:"https://example.test/rates"}]}} />);
  expect(screen.getByRole("status")).toHaveTextContent("A figure in the AI explanation could not be verified");
  expect(screen.getByRole("table")).toHaveTextContent("8.3%");
  expect(screen.getByText(/Matching member contribution rate/)).toBeInTheDocument();
  const email = new URL(screen.getByRole("link",{name:/share answer by email/i}).getAttribute("href")!);
  expect(email.searchParams.get("body")).toContain("could not be verified");
  expect(email.searchParams.get("body")).toContain("8.3%");
  expect(email.searchParams.get("body")).toContain("https://example.test/rates");
});

it("shows a missing-table reason distinctly from no matching information", () => {
  render(<AnswerPanel answer={{question:"Question",answer:"The table below shows rates.",generation_mode:"model",sources:[]}} />);
  expect(screen.getByRole("status")).toHaveTextContent("table that was not available");
  expect(screen.queryByText(/temporarily unavailable/)).not.toBeInTheDocument();
});
