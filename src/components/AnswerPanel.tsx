import { fallbackMessage } from "../api/fallbackMessage";
import { ensureConsistentAnswer } from "../api/answerConsistency";
import type { AskResponse } from "../api/types";
import { TopArticle } from "./TopArticle";

interface Props { answer: AskResponse; }

export function AnswerPanel({ answer: receivedAnswer }: Props) {
  const answer = ensureConsistentAnswer(receivedAnswer);
  const topSource = answer.top_source ?? answer.sources[0] ?? null;
  const sources = answer.sources.length ? answer.sources : topSource ? [topSource] : [];
  const tables = (answer.evidence_tables ?? []).filter(t =>
    t.headers.length > 0 && t.headers.every(h => h.trim()) && t.rows.length > 0 &&
    t.rows.every(row => row.length === t.headers.length && row.every(cell => cell.trim())));
  const selectedRate = tables.length ? answer.selected_rate : null;
  const missingTable = tables.length === 0 &&
    /\b(tables?|tabular)\b/i.test(answer.answer);
  const displayAnswer = missingTable
    ? "I couldn't produce a reliable answer from the retrieved information. Please check the linked source articles or clarify your question."
    : answer.answer;
  const emailBody = [answer.question,
    !missingTable && answer.generation_mode === "model" ? "AI-explained answer" : "Source article text",
    ...(answer.generation_mode === "fallback" || answer.fallback_reason ? [fallbackMessage(answer.fallback_reason)] : []),
    displayAnswer,
    ...(selectedRate ? [`Matching member contribution rate: ${selectedRate}`] : []),
    ...tables.map(t => [t.title, `Effective from: ${t.effective_from ?? "Not specified"}`,
      t.headers.join(" | "), ...t.rows.map(row => row.join(" | "))].join("\n")),
    "Sources:", ...sources.map(s => `${s.title}\n${s.url}`)].join("\n\n");
  return (
    <section className="answer" aria-label="Answer">
      <h2 className="answer__heading">Answer</h2>
      {answer.generation_mode === "model" && !missingTable && <p className="answer__mode">AI-explained answer · Based on supporting source evidence</p>}
      {(answer.generation_mode === "extractive" || answer.generation_mode === "fallback") && (
        <p className="answer__mode" role="status">{answer.generation_mode === "fallback"
          ? fallbackMessage(answer.fallback_reason)
          : "AI explanation is not enabled. Showing the source evidence."}</p>
      )}
      {answer.generation_mode === "no_evidence" && <p className="answer__mode" role="status">{answer.fallback_reason ? fallbackMessage(answer.fallback_reason) : "Insufficient matching information to answer reliably."}</p>}
      <div className="answer__body">{displayAnswer}</div>
      {selectedRate && <p className="answer__rate">Matching member contribution rate: <strong>{selectedRate}</strong>, based on the pensionable pay and period in your question.</p>}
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
