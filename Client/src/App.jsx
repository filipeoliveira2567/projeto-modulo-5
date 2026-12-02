import { useState, useEffect } from "react";
import Herois from "./Herois.jsx";

function App() {
  const [filter, setFilter] = useState("Todos");
  const [search, setSearch] = useState("");
  const [randomHero, setRandomHero] = useState(null);
  const [sorted, setSorted] = useState(false);
  const [herois, setHerois] = useState([]);
  const [load, isLoading] = useState(false);
  const [server, serverUP] = useState(true);
  const [nome, setNome] = useState("");
  const [type, setType] = useState("Dano");
  const [attack, setAttack] = useState("");
  const [defense, setDefense] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    isLoading(true);
    serverUP(true);

    fetch("http://localhost:3000/api/herois")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Erro HTTP: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setHerois(data);
      })
      .catch((error) => {
        console.error(error);
        serverUP(false);
      })
      .finally(() => {
        isLoading(false);
      });
  }, []);

  let visible = herois
    .filter((heroi) => filter === "Todos" || heroi.type === filter)
    .filter((heroi) =>
      (heroi.name || "").toLowerCase().includes(search.toLowerCase())
    );

  if (sorted) {
    visible = [...visible].sort((a, b) => b.attack - a.attack);
  }

  async function handleDelete(id) {
    setDeleteError("");
    setDeletingId(id);

    try {
      const res = await fetch(
        `http://localhost:3000/api/herois/${id}`,
        { method: "DELETE" }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Não foi possível apagar o herói.");
      }

      setHerois((prevHerois) =>
        prevHerois.filter((heroi) => heroi.id !== id)
      );

      if (randomHero?.id === id) {
        setRandomHero(null);
      }
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeletingId(null);
    }
  }

  async function pickRandom() {
    try {
      const res = await fetch(
        "http://localhost:3000/api/herois/aleatorio"
      );

      if (!res.ok) {
        throw new Error(`Erro HTTP: ${res.status}`);
      }

      const data = await res.json();
      setRandomHero(data);
    } catch (error) {
      console.log("Erro a buscar o herói", error);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (nome.trim() === "") {
      setFormError("O nome é obrigatório.");
      return;
    }

    const attackNumber = Number(attack);
    const defenseNumber = Number(defense);

    if (
      attack === "" || defense === "" ||
      !Number.isFinite(attackNumber) || attackNumber < 0 ||
      !Number.isFinite(defenseNumber) || defenseNumber < 0
    ) {
      setFormError("Ataque e defesa têm de ser números iguais ou superiores a 0.");
      return;
    }

    const heroiNovo = {
      name: nome.trim(),
      type,
      attack: attackNumber,
      defense: defenseNumber
    };

    setSaving(true);

    try {
      const res = await fetch("http://localhost:3000/api/herois", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(heroiNovo)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Não foi possível guardar o herói.");
      }

      setHerois((prevHerois) => [...prevHerois, data]);
      setNome("");
      setType("Dano");
      setAttack("");
      setDefense("");
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {load ? (
        <p>A carregar...</p>
      ) : !server ? (
        <main>
          <h1>Erro ao carregar</h1>
          <p>Não foi possível aceder à API.</p>
        </main>
      ) : (
        <main>
          <h1>Overwatch Heroes</h1>

          <p>
            Tenho {herois.length} heróis · a mostrar {visible.length}
          </p>

          <div>
            <button onClick={() => setFilter("Todos")}>
              Todos
            </button>

            <button onClick={() => setFilter("Dano")}>
              Dano
            </button>

            <button onClick={() => setFilter("Tanque")}>
              Tanque
            </button>

            <button onClick={() => setFilter("Suporte")}>
              Suporte
            </button>

            <button onClick={() => setSorted(!sorted)}>
              {sorted ? "Ordem original" : "Ordenar por ataque"}
            </button>
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar herói..."
          />

          {visible.length === 0 ? (
            <p>Nenhum herói encontrado.</p>
          ) : (
            <ul>
              {visible.map((heroi) => (
                <Herois
                  key={heroi.id}
                  {...heroi}
                  onDelete={handleDelete}
                  deleting={deletingId === heroi.id}
                />
              ))}
            </ul>
          )}

          {deleteError && <p className="error" role="alert">{deleteError}</p>}

          <h2>Herói aleatório</h2>

          <button onClick={pickRandom}>
            Escolher outro
          </button>

          {randomHero && (
            <p>
              <b>{randomHero.name}</b> — {randomHero.type} ·
              ataque {randomHero.attack} · defesa {randomHero.defense}
            </p>
          )}

          <h2>Adicionar herói</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="nome"
              placeholder="Nome do herói"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />

            <select
              name="type"
              required
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="Dano">Dano</option>
              <option value="Tanque">Tanque</option>
              <option value="Suporte">Suporte</option>
            </select>

            <input
              type="number"
              name="attack"
              placeholder="Ataque"
              min="0"
              required
              value={attack}
              onChange={(e) => setAttack(e.target.value)}
            />

            <input
              type="number"
              name="defense"
              placeholder="Defesa"
              min="0"
              required
              value={defense}
              onChange={(e) => setDefense(e.target.value)}
            />

            <button type="submit" disabled={saving}>
              {saving ? "A guardar..." : "Guardar herói"}
            </button>

            {formError && <p className="error">{formError}</p>}
          </form>
        </main>
      )}
    </>
  );
}

export default App;
