fn main() {
    let mut money = 1000;
    let price = 350;

    if money >= price {
        money = money - price;
        println!("Покупка совершена");
    }

    println!("{money}");
}
