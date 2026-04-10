public class Main {

    public static void main(String[] args) {
        // exemplo 1
        int x;
        double y;
        x = 5;
        y = 30 * x;
        System.out.println(y);

        // exemplo 2
        double A, B, h, area;
        A = 6.0;
        B = 8.0;
        h = 5.0;
        area = (A + B) / 2.0 * h;
        System.out.println(area);


        // exemplo de Casting 
        int a, b;
        double resultado;
        a = 5;
        b = 2;
        resultado =  (double) a / b;
        System.out.println(resultado);

    }
}