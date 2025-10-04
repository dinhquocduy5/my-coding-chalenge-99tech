
var sum_to_n_a = function(n) {
    var s = 0;
    for (var i = 1; i <= n; i++) {
        s = s + i;
    }
    return s;
};


var sum_to_n_b = function(n) {
    var res = 0;
    var j = 1;
    while (j <= n) {
        res += j;
        j++;
    }
    return res;
};


var sum_to_n_c = function(n) {
    return n * (n + 1) / 2;
};