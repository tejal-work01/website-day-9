import { useState } from "react";

function QuantityInput() {

    const [quantity, setQuantity] = useState(1);

    return(
        <div>
            <h2> enter quantity</h2>

            <input type="number" min= "1" value={quantity} onChange={ (event) => setQuantity(event.target.value) }/>

            <p>Quantity is : {quantity}</p>
        </div>
    );


}

export default QuantityInput;