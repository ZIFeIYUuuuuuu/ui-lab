import React from "react";
"use client";
import { useState } from "react";
import { SheetTrigger } from "react-aria-components/Sheet";
import { Sheet, Heading } from "../../_shared/react-aria-starter/Sheet.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Minus, Plus, ShoppingCart } from "lucide-react";
function Example(props) {
  let [items, setItems] = useState([
    { name: "Pork Bao", detail: "Steamed \xB7 2 pieces", emoji: "\u{1F95F}", price: 4.5, qty: 2 },
    { name: "Spicy Ramen", detail: "Extra spicy \xB7 Soft egg", emoji: "\u{1F35C}", price: 13, qty: 1 },
    { name: "Mango Boba", detail: "Less ice \xB7 50% sweet", emoji: "\u{1F9CB}", price: 5.75, qty: 1 }
  ]);
  let update = (name, delta) => setItems((items2) => items2.map((item) => item.name === name ? { ...item, qty: item.qty + delta } : item).filter((item) => item.qty > 0));
  let subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  let delivery = items.length ? 2.99 : 0;
  return <SheetTrigger>
      <Button>
        <ShoppingCart size={18} />
        <span>Cart ({items.reduce((n, item) => n + item.qty, 0)})</span>
      </Button>

      <Sheet {...props}>


        <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
          <Heading slot="title">Your order</Heading>
          <p style={{ margin: "0 0 20px", color: "var(--gray-1000)" }}>Delivering from Bao Bros · 25–35 min</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-4)", flexGrow: 1 }}>
            {items.map((item) => <div key={item.name} style={{ display: "flex", alignItems: "center", gap: "var(--spacing-3)" }}>
                <span style={{ width: "calc(15 * var(--spacing))", height: "calc(15 * var(--spacing))", borderRadius: 12, background: "var(--gray-200)", fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{item.emoji}</span>
                <div style={{ display: "flex", alignItems: "center", columnGap: "var(--spacing-3)", rowGap: 4, flexWrap: "wrap", flexGrow: 1 }}>
                  <div style={{ flexGrow: 100, minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: "var(--gray-1000)" }}>{item.detail}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, flexGrow: 1 }}>
                    <Button aria-label={`Remove one ${item.name}`} variant="secondary" onPress={() => update(item.name, -1)}><Minus size={16} /></Button>
                    <span style={{ minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                    <Button aria-label={`Add one ${item.name}`} variant="secondary" onPress={() => update(item.name, 1)}><Plus size={16} /></Button>
                    <span style={{ minWidth: "6ch", textAlign: "end", flexGrow: 1 }}>${(item.price * item.qty).toFixed(2)}</span>
                  </div>
                </div>
              </div>)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, margin: "20px 0", paddingTop: 16, borderTop: "1px solid var(--gray-300)" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>Delivery fee</span><span>${delivery.toFixed(2)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600 }}><span>Total</span><span>${(subtotal + delivery).toFixed(2)}</span></div>
          </div>
          <Button slot="close" style={{ width: "100%" }}>Place order</Button>
        </div>

      </Sheet>
    </SheetTrigger>;
}

export default Example;
