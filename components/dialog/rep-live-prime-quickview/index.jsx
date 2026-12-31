import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, Heart, Minus, Plus, ShoppingBag, Star, Trash2, X } from "lucide-react";
import coralSide from "./assets/coral-angle.jpg";
import coralFront from "./assets/coral-side.jpg";
import graphite from "./assets/graphite.jpg";
import lime from "./assets/lime.jpg";
import "./style.css";

const sizes = [38.5, 39, 40, 40.5, 41, 42, 42.5, 43, 44, 44.5, 45, 45.5, 46, 47, 47.5];
const styles = [
  {
    name: "Coral",
    color: "#f38053",
    price: 125,
    photos: [coralFront, coralSide],
    unavailable: [40.5, 42, 44],
    title: "Air runner",
    description: "Warm coral accents, pale suede panels and a cushioned heel.",
  },
  {
    name: "Graphite",
    color: "#45484a",
    price: 138,
    photos: [graphite],
    unavailable: [39, 40.5, 43],
    title: "Road trainer",
    description: "A graphite mesh upper with a slim profile and a contrast sole.",
  },
  {
    name: "Lime",
    color: "#b8e143",
    price: 152,
    photos: [lime],
    unavailable: [38.5, 41, 45.5],
    title: "Tempo runner",
    description: "Bright lime knit meets a sculpted sole with a black accent.",
  },
];
const money = (value) => "$" + value.toFixed(2);

function Pictures({ item }) {
  const [photo, view] = useState(0);
  const pointer = useRef(null);
  const shift = (step) => view((current) => (current + step + item.photos.length) % item.photos.length);
  return (
    <div
      className="shoe-image"
      data-model={item.name}
      role="region"
      aria-label="Product photos"
      tabIndex={item.photos.length > 1 ? 0 : -1}
      onKeyDown={(event) => {
        if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
        event.preventDefault();
        shift(event.key === "ArrowRight" ? 1 : -1);
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || event.target.closest("button")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pointer.current = event.clientX;
      }}
      onPointerCancel={() => {
        pointer.current = null;
      }}
      onPointerUp={(event) => {
        if (pointer.current === null) return;
        const delta = event.clientX - pointer.current;
        pointer.current = null;
        if (Math.abs(delta) > 25) shift(delta < 0 ? 1 : -1);
      }}
    >
      {item.photos.map((src, index) => (
        <img
          key={src}
          src={src}
          alt={item.name + " " + item.title + " view " + (index + 1)}
          draggable={false}
          aria-hidden={photo !== index}
        />
      ))}
      {item.photos.length > 1 && (
        <div className="shoe-pages">
          {item.photos.map((src, index) => (
            <button
              key={src}
              type="button"
              aria-label={"View " + (index + 1)}
              aria-pressed={index === photo}
              onClick={() => view(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Product({ index, choose, selected, setSize, saved, toggle, add }) {
  const item = styles[index];
  return (
    <div className="detail-layout">
      <Pictures key={item.name} item={item} />
      <section className="item-data">
        <header>
          <h2 id="item-title" tabIndex={-1}>
            {item.title}
          </h2>
          <strong>{money(item.price)}</strong>
        </header>
        <div className="shoe-scroll">
          <div className="shoe-stars" aria-label="Five stars">
            {[1, 2, 3, 4, 5].map((value) => (
              <Star key={value} size={13} fill="currentColor" />
            ))}
            <span>5.0</span>
          </div>
          <p>{item.description}</p>
          <fieldset>
            <legend>
              Color <span>{item.name}</span>
            </legend>
            <div className="shoe-tones">
              {styles.map((option, position) => (
                <button
                  type="button"
                  key={option.name}
                  aria-label={option.name}
                  aria-pressed={index === position}
                  style={{ "--tone": option.color }}
                  onClick={() => choose(position)}
                />
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              Select size <span>EU</span>
            </legend>
            <div className="shoe-sizes">
              {sizes.map((size) => (
                <button
                  type="button"
                  aria-label={"Size " + size}
                  aria-pressed={selected === size}
                  key={size}
                  disabled={item.unavailable.includes(size)}
                  onClick={() => setSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <footer>
          <button className="buy" type="button" disabled={!selected} onClick={add}>
            Add to bag
          </button>
          <button
            className="favorite"
            type="button"
            aria-pressed={saved}
            aria-label="Favorite"
            onClick={toggle}
          >
            <Heart size={15} fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Favorite"}
          </button>
        </footer>
      </section>
    </div>
  );
}

function Bag({ lines, back, update }) {
  return (
    <section className="bag-contents">
      <header>
        <button type="button" className="q-icon" aria-label="Back to product" onClick={back}>
          <ChevronLeft size={18} />
        </button>
        <h2 id="item-title" tabIndex={-1}>
          Shopping bag
        </h2>
      </header>
      <div className="bag-scroll">
        {!lines.length && <p>Your bag is empty.</p>}
        {lines.map((line) => {
          const item = styles[line.index];
          const label = item.name + " " + line.size;
          return (
            <article key={line.key}>
              <img src={item.photos[0]} alt={item.name + " " + item.title} />
              <div>
                <strong>{item.title}</strong>
                <small>
                  {item.name} · EU {line.size}
                </small>
              </div>
              <div className="bag-quantity">
                <button
                  type="button"
                  aria-label={"Fewer " + label}
                  disabled={line.units <= 1}
                  onClick={() => update(line, line.units - 1)}
                >
                  <Minus size={13} />
                </button>
                <output>{line.units}</output>
                <button
                  type="button"
                  aria-label={"More " + label}
                  onClick={() => update(line, line.units + 1)}
                >
                  <Plus size={13} />
                </button>
              </div>
              <span>{money(line.units * item.price)}</span>
              <button
                className="q-icon"
                type="button"
                aria-label={"Remove " + label}
                onClick={() => update(line, 0)}
              >
                <Trash2 size={15} />
              </button>
            </article>
          );
        })}
      </div>
      <footer>
        <span>Subtotal</span>
        <strong>
          {money(lines.reduce((amount, line) => amount + line.units * styles[line.index].price, 0))}
        </strong>
      </footer>
      <button className="buy" type="button" onClick={back}>
        Continue browsing
      </button>
    </section>
  );
}

export default function Quickview({ onBagChange }) {
  const modal = useRef(null);
  const [index, choose] = useState(0);
  const [sizesByItem, setSizes] = useState({});
  const [favorites, setFavorites] = useState([]);
  const [bag, setBag] = useState([]);
  const [showBag, changeMode] = useState(false);
  const selected = sizesByItem[index];
  const saved = favorites.includes(index);
  function open(mode = false) {
    changeMode(mode);
    if (!modal.current.open) modal.current.showModal();
    modal.current.querySelector("h2")?.focus({ preventScroll: true });
  }
  useEffect(() => {
    open();
  }, []);
  useEffect(() => {
    if (modal.current.open) modal.current.querySelector("h2")?.focus({ preventScroll: true });
  }, [showBag]);
  function update(next) {
    setBag(next);
    onBagChange?.(next);
  }
  function count(line, units) {
    update(
      units
        ? bag.map((entry) => (entry.key === line.key ? { ...entry, units } : entry))
        : bag.filter((entry) => entry.key !== line.key),
    );
  }
  function add() {
    if (!selected) return;
    const key = index + "-" + selected;
    const old = bag.find((line) => line.key === key);
    if (old) count(old, old.units + 1);
    else update([...bag, { index, size: selected, key, units: 1 }]);
    changeMode(true);
  }
  return (
    <main className="shop-sample">
      <header>
        <strong>Daily runners</strong>
        <button aria-label="Open bag" onClick={() => open(true)}>
          <ShoppingBag size={16} />
          {bag.reduce((total, line) => total + line.units, 0)}
        </button>
      </header>
      <section className="shoe-rack">
        {styles.map((item, position) => (
          <button
            key={item.name}
            type="button"
            aria-label={"Quick view " + item.name}
            onClick={() => {
              choose(position);
              open();
            }}
          >
            <img src={item.photos[0]} alt={item.name + " " + item.title} />
            <span>
              {item.name}
              {favorites.includes(position) && <Heart size={13} fill="currentColor" />}
            </span>
            <small>Quick view</small>
          </button>
        ))}
      </section>
      <dialog
        ref={modal}
        aria-labelledby="item-title"
        className="quick-sheet"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            modal.current.close();
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientY < rect.top ||
            event.clientX > rect.right ||
            event.clientY > rect.bottom
          )
            modal.current.close();
        }}
      >
        <button
          type="button"
          className="q-icon quick-x"
          aria-label="Close quick view"
          onClick={() => modal.current.close()}
        >
          <X size={18} />
        </button>
        {showBag ? (
          <Bag lines={bag} back={() => changeMode(false)} update={count} />
        ) : (
          <Product
            index={index}
            choose={choose}
            selected={selected}
            saved={saved}
            setSize={(size) => setSizes({ ...sizesByItem, [index]: size })}
            toggle={() =>
              setFavorites(saved ? favorites.filter((value) => value !== index) : [...favorites, index])
            }
            add={add}
          />
        )}
      </dialog>
    </main>
  );
}
