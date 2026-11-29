import './TeamMemberRow.css';

// One person on a business's team (or a pending invite), with their role.
function TeamMemberRow({ name, detail, role, isYou = false, onRemove }) {
  return (
    <li className="team-member-row">
      <span className="team-member-row__who">
        <span className="team-member-row__name">{name}{isYou && <span className="team-member-row__you">You</span>}</span>
        <span className="team-member-row__detail">{detail}</span>
      </span>
      <span className="team-member-row__role">{role === 'owner' ? 'Owner' : 'Member'}</span>
      {onRemove && (
        <button type="button" className="team-member-row__remove" onClick={onRemove} aria-label={`Remove ${name}`}>Remove</button>
      )}
    </li>
  );
}

export default TeamMemberRow;
