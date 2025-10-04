import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import "./App.css";

interface TokenRaw {
  currency: string;
  price: number;
  date: string;
}

interface Token extends TokenRaw {
  logo: string;
}

const PRICE_URL = "https://interview.switcheo.com/prices.json";

const TOKEN_ICON_URL = (symbol: string) =>
  `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg`;

function fetchTokens(cb: (arr: Token[]) => void) {
  fetch(PRICE_URL)
    .then((res) => res.json())
    .then((data) => {
      const arr: Token[] = [];
      for (const k in data) {
        const v = data[k];
        if (v.price && v.currency) {
          arr.push({
            currency: v.currency,
            price: v.price,
            date: v.date,
            logo: TOKEN_ICON_URL(v.currency),
          });
        }
      }
      cb(arr);
    });
}


function App() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [swapResult, setSwapResult] = useState<string>("");

  const { register, handleSubmit, setValue, watch, getValues } = useForm({
    defaultValues: { from: "", to: "", amount: "" },
  });

  useEffect(() => {
    fetchTokens((arr) => {
      setTokens(arr);
      setValue("from", arr[0]?.currency || "");
      setValue("to", arr[1]?.currency || "");
      setLoading(false);
    });
  }, [setValue]);

  const from = watch("from");
  const to = watch("to");
  const amount = watch("amount");
  const fromToken = tokens.find((t) => t.currency === from);
  const toToken = tokens.find((t) => t.currency === to);
  let result = "";
  if (amount && fromToken && toToken) {
    const amt = parseFloat(amount);
    if (!isNaN(amt) && amt > 0) {
      result = ((amt * fromToken.price) / toToken.price).toFixed(6);
    }
  }

  function handleSwap() {
    const curFrom = getValues("from");
    const curTo = getValues("to");
    setValue("from", curTo);
    setValue("to", curFrom);
    setError("");
    setSwapResult("");
  }

  function onSubmit() {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError("Please enter a valid amount");
      setSwapResult("");
      return;
    }
    setError("");
    setSwapResult(`Swapped ${amount} ${from} to ${result} ${to}!`);
  }

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: 40 }}>
        Loading tokens...
      </div>
    );
  }

  return (
    <div className="swap-container">
      <form
        className="swap-form"
        onSubmit={handleSubmit(onSubmit)}
        autoComplete="off"
      >
        <h2>Swap</h2>
        <div className="swap-row">
          <label htmlFor="from-token">From</label>
          <select id="from-token" {...register("from")}> 
            {tokens.map((t) => (
              <option value={t.currency} key={t.currency}>
                {t.currency}
              </option>
            ))}
          </select>
          {fromToken && (
            <img
              src={fromToken.logo}
              alt={fromToken.currency}
              className="token-logo"
            />
          )}
        </div>
        <div className="swap-row">
          <label htmlFor="to-token">To</label>
          <select id="to-token" {...register("to")}> 
            {tokens.map((t) => (
              <option value={t.currency} key={t.currency}>
                {t.currency}
              </option>
            ))}
          </select>
          {toToken && (
            <img
              src={toToken.logo}
              alt={toToken.currency}
              className="token-logo"
            />
          )}
        </div>
        <div className="swap-row">
          <label htmlFor="amount-send">Amount to send</label>
          <input
            id="amount-send"
            type="number"
            min="0"
            step="any"
            placeholder="0.00"
            autoComplete="off"
            {...register("amount")}
          />
        </div>
        <div className="swap-row">
          <label htmlFor="amount-receive">Amount to receive</label>
          <input
            id="amount-receive"
            type="text"
            value={result}
            readOnly
            placeholder="0.00"
          />
        </div>
        <div className="swap-row swap-actions">
          <button type="button" className="swap-btn" onClick={handleSwap}>
            SWAP
          </button>
          <button type="submit" className="confirm-btn">
            CONFIRM SWAP
          </button>
        </div>
        {error && <div className="error-msg">{error}</div>}
        {swapResult && <div className="swap-result" style={{marginTop:12, color:'#059669', fontWeight:500}}>{swapResult}</div>}
      </form>
    </div>
  );
}
export default App;
