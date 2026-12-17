import { useState } from "react";

function SideToggle (){
    const [side,setSide] = useState(false);

    return (

        <div>
            <h2>Buy/Sell</h2>

            <button
  style={{
    backgroundColor: side === "BUY" ? "green" : "red",
    color: "white"
  }}
  onClick={() => setSide(side === "BUY" ? "SELL" : "BUY")}
>
  {side}
</button>
            

            <p>You selected: {side ? "BUY" : "SELL"} </p>


        </div>
    );
}

export default SideToggle;
