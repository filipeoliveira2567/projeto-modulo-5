function Herois({ id, name, type, attack, defense, onDelete, deleting }) {
  return (
    <li>
      <b>{name}</b> — {type}, ataque: {attack}
      {attack >= 6 && <span className="strong"> forte</span>},
      defesa: {defense}

      <button onClick={() => onDelete(id)} disabled={deleting}>
        {deleting ? "A apagar..." : "Apagar"}
      </button>
    </li>
  );
}

export default Herois;
