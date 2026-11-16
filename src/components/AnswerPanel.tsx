import type { AskResponse } from "../api/types";
import { TopArticle } from "./TopArticle";

interface Props { answer: AskResponse; }

export function AnswerPanel({ answer }: Props) {
  const topSource = answer.top_source ?? answer.sources[0] ?? null;
  const sources = answer.sources.length ? answer.sources : topSource ? [topSource] : [];
  const tables = answer.evidence_tables ?? [];
  const emailBody = [answer.question,
    answer.generation_mode === "model" ? "AI-explained answer" : "Source article text",
    answer.answer,
    ...(answer.selected_rate ? [`Matching member contribution rate: ${answer.selected_rate}`] : []),
    ...tables.map(t => [t.title, `Effective from: ${t.effective_from ?? "Not specified"}`,
      t.headers.join(" | "), ...t.rows.map(row => row.join(" | "))].join("\n")),
    "Sources:", ...sources.map(s => `${s.title}\n${s.url}`)].join("\n\n");
  return (
    <section className="answer" aria-label="Answer">
      <h2 className="answer__heading">Answer</h2>
      {answer.generation_mode === "model" && <p className="answer__mode">AI-explained answer · Based on supporting source evidence</p>}
      {(answer.generation_mode === "extractive" || answer.generation_mode === "fallback") && (
        <p className="answer__mode" role="status">{answer.generation_mode === "fallback"
          ? "AI explanation is temporarily unavailable. Showing the source evidence."
          : "AI explanation is not enabled. Showing the source evidence."}</p>
      )}
      <div className="answer__body">{answer.answer}</div>
      {answer.selected_rate && <p className="answer__rate">Matching member contribution rate: <strong>{answer.selected_rate}</strong>, based on the pensionable pay and period in your question.</p>}
      {tables.map((table, index) => (
        <div className="answer__table" key={`${table.source_url}-${table.effective_from}-${index}`}>
          <table>
            <caption>{table.title}{table.effective_from ? ` · Effective from ${table.effective_from}` : ""}</caption>
            <thead><tr>{table.headers.map((header, i) => <th scope="col" key={i}>{header}</th>)}</tr></thead>
            <tbody>{table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ))}
      {topSource && <TopArticle source={topSource} />}
      {sources.length > 1 && <div className="answer__sources" aria-label="Supporting sources">
        <h3>Supporting sources</h3>
        <ul>{sources.filter(s => s.url !== topSource?.url).map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul>
      </div>}
      {topSource && <a href={`mailto:?subject=${encodeURIComponent(topSource.title)}&body=${encodeURIComponent(emailBody)}`}>Share answer by email</a>}
    </section>
  );
}
