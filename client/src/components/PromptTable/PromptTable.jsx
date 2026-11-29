import './PromptTable.css';

// Tracked prompts with language, mention rate (as a bar) and average position.
function PromptTable({ prompts }) {
  return (
    <table className="prompt-table">
      <thead>
        <tr>
          <th scope="col">Prompt</th>
          <th scope="col">Mentioned</th>
          <th scope="col" className="prompt-table__num">Pos.</th>
        </tr>
      </thead>
      <tbody>
        {prompts.map((p) => (
          <tr key={p.id}>
            <td>
              <span className="prompt-table__text">{p.text}</span>
              <span className="prompt-table__meta">
                <span className="prompt-table__lang">{p.language.toUpperCase()}</span>
                {p.topic}
              </span>
            </td>
            <td className="prompt-table__rate">
              {p.mentionRate === null ? (
                <span className="prompt-table__none">Not asked yet</span>
              ) : (
                <>
                  <span className="prompt-table__bar" aria-hidden="true">
                    <span className={p.mentionRate < 30 ? 'prompt-table__fill prompt-table__fill--weak' : 'prompt-table__fill'} style={{ width: `${p.mentionRate}%` }} />
                  </span>
                  <span className="num">{p.mentionRate}%</span>
                </>
              )}
            </td>
            <td className="prompt-table__num num">{p.position ?? '–'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default PromptTable;
