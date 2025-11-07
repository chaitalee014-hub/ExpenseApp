import React, { useState, useEffect } from "react";
import "./Expense.css";

function Expense() {
  const [expenses, setExpenses] = useState(() => {
    return JSON.parse(localStorage.getItem("expenses") || "[]");
  });

  const [form, setForm] = useState({
    payer: "",
    amount: "",
    description: "",
    participants: "",
    date: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const addExpense = (e) => {
    e.preventDefault();
    if (!form.payer || !form.amount) return;

    const participantsArray = form.participants
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);

    setExpenses([
      ...expenses,
      {
        ...form,
        id: Date.now(),
        amount: parseFloat(form.amount),
        participants: participantsArray,
      },
    ]);

    setForm({
      payer: "",
      amount: "",
      description: "",
      participants: "",
      date: new Date().toISOString().split("T")[0],
    });
  };

  const deleteExpense = (id) =>
    setExpenses(expenses.filter((e) => e.id !== id));

  const calculateDetailedBalances = () => {
    const balances = {};
    expenses.forEach(({ payer, amount, participants }) => {
      const share = amount / participants.length;
      if (!balances[payer]) balances[payer] = {};
      participants.forEach((p) => {
        balances[payer][p] = (balances[payer][p] || 0) + share;
      });
    });
    return balances;
  };

  const detailedBalances = calculateDetailedBalances();

  // Floating symbols
  const floatingSymbols = Array.from({ length: 15 }, (_, i) => {
    const symbols = ["₹"];
    return {
      id: i,
      symbol: symbols[i % symbols.length],
      left: Math.random() * 90 + "%",
      top: Math.random() * 90 + "%",
      size: ["small", "medium", "large"][Math.floor(Math.random() * 3)],
      duration: 10 + Math.random() * 15 + "s",
    };
  });

  return (
    <div className="root">
      {/* Floating symbols */}
      {floatingSymbols.map((s) => (
        <div
          key={s.id}
          className={`symbol ${s.size}`}
          style={{
            left: s.left,
            top: s.top,
            animationDuration: s.duration,
          }}
        >
          {s.symbol}
        </div>
      ))}

      <div className="app">
        <h1>Expense Sharing App</h1>

        <form onSubmit={addExpense}>
          {["payer", "amount", "description", "participants", "date"].map(
            (field) => (
              <input
                key={field}
                name={field}
                type={
                  field === "amount"
                    ? "number"
                    : field === "date"
                    ? "date"
                    : "text"
                }
                value={form[field]}
                onChange={handleChange}
                placeholder={
                  field === "participants"
                    ? "Participants (comma-separated)"
                    : field.charAt(0).toUpperCase() + field.slice(1)
                }
                required={field === "payer" || field === "amount"}
              />
            )
          )}
          <button type="submit">Add</button>
        </form>

        <h2>Expenses</h2>
        {expenses.length === 0 ? (
          <p>No expenses added.</p>
        ) : (
          <ul>
            {expenses.map(
              ({ id, payer, amount, description, participants, date }) => (
                <li key={id}>
                  <strong>{payer}</strong> paid ₹{amount.toFixed(2)}
                  {description && ` - ${description}`}
                  <br />
                  Shared with: {participants.join(", ")}
                  <br />
                  Date: {date}
                  <br />
                  <button onClick={() => deleteExpense(id)}>Delete</button>
                </li>
              )
            )}
          </ul>
        )}

        <h2>Balances</h2>
        {Object.keys(detailedBalances).length === 0 ? (
          <p>No balances yet.</p>
        ) : (
          <ul className="balances">
            {Object.entries(detailedBalances).map(
              ([payer, participantsBalances]) => (
                <li key={payer}>
                  <span className="balance-payer">{payer}</span>
                  <ul>
                    {Object.entries(participantsBalances).map(
                      ([participant, balance]) => (
                        <li key={participant}>
                          {participant}: +₹{balance.toFixed(2)}
                        </li>
                      )
                    )}
                  </ul>
                </li>
              )
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Expense;
