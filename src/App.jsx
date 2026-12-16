import React from 'react';
import ReactDOM from 'react-dom/client';
import Header from './component/Header';
import FoodOption from './component/FoodOption'
import Grocery from './component/Grocery'
import Dineout from './component/Dineout';
import Banner from './component/Banner';
import Cites from './component/Cites';
import OrderGrocer from './component/OrderGrocer';
import Footer from './component/Footer';

function App() {
    return (
        <>
        <Header></Header>
        <FoodOption></FoodOption>
        <Grocery></Grocery>
        <Dineout></Dineout>
        <Banner></Banner>
        <Cites></Cites>
        <OrderGrocer></OrderGrocer>
        <Footer></Footer>
        </>
    )
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
