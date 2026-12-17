function Badge({ side }) {
  return (
    <span className={side === "BUY" ? "badge buy" : "badge sell"}>
      {side}
    </span>
  );
}

export default Badge;