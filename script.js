const code_alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

// the game has a check to make sure code_length is the right value
// if something breaks due to this that's on me for being lazy
const code_length = 10;
const checksum_bits = 5;
const result = document.getElementById('result');
const decode_result = document.getElementById('decode_result');

// handles variable bit sizes
const dict_bit_sizes = {
    "version": 5,
    "pronouns": 2,
    "skin_color": 3,
    "hair_color": 5,
    "favorite_color": 5,
    "kayleigh": 2,
    "meredith": 2,
    "eugene": 2,
    "felix": 2,
    "viola": 2,
    "sunny": 2,
    };

function generate_headcode() {
    var dict = {
        "version": 0,
        "pronouns": document.querySelector('#pronouns').value,
        "skin_color": document.querySelector('#skin_color').value,
        "hair_color": document.querySelector('#hair_color').value,
        "favorite_color": document.querySelector('#favorite_color').value,
        "kayleigh": document.querySelector('#kayleigh').value,
        "meredith": document.querySelector('#meredith').value,
        "eugene": document.querySelector('#eugene').value,
        "felix": document.querySelector('#felix').value,
        "viola": document.querySelector('#viola').value,
        "barkley": document.querySelector('#barkley').value,
        "sunny": document.querySelector('#sunny').value,

        // doing this since unticking a checkbox does not send a value
        "ianthe": document.querySelector('#ianthe').checked ? 1 : 0,
        "starter_bansheep": document.querySelector('#starter_bansheep').checked ? 1 : 0,
        "starter_candevil": document.querySelector('#starter_candevil').checked ? 1 : 0,
        "frankie": document.querySelector('#frankie').checked ? 1 : 0,
        "hoylake": document.querySelector('#hoylake').checked ? 1 : 0,
        "kirby": document.querySelector('#kirby').checked ? 1 : 0,
        "vin": document.querySelector('#vin').checked ? 1 : 0,
        "lenna": document.querySelector('#lenna').checked ? 1 : 0,
        "gwenivar": document.querySelector('#gwenivar').checked ? 1 : 0,
        "helia": document.querySelector('#helia').checked ? 1 : 0,
        "merline": document.querySelector('#merline').checked ? 1 : 0,
        "black_shuck": document.querySelector('#black_shuck').checked ? 1 : 0,
    };

    // implements _get_int_code() from vanilla
    // the maximum value of int_code is 35184371615680 < 2^53 - 1
    // but bitwise operations in javascript use 32-bit integers
    // so we have to use bigint to avoid overflow, as godot's int goes as high as 2^63 - 1
    var int_code = BigInt(0);
    var pos = 0;
    
    for (const key in dict) {
        var bits_size = 1;
        if (key in dict_bit_sizes) {
            bits_size = dict_bit_sizes[key];
        }
        var key_value = dict[key] & ((1 << bits_size) - 1);
        int_code |= ( BigInt(key_value) << BigInt(pos) );
        pos += bits_size;
    }

    var checksum_value = checksum(int_code);
    int_code |= BigInt(checksum_value) << BigInt(pos);

    var raw_string = encode(int_code);
    var headcode_string = raw_string.slice(0, 2) + "-" + raw_string.slice(2, 6) + "-" + raw_string.slice(6);
    result.value = headcode_string;
}

// i can't identify which algorithm this might be based on
function checksum(code_int) {
    var checksum_result = BigInt(0);
    var i = 0;
    while (code_int != 0) {
        var word = BigInt(code_int) & ((1n << BigInt(checksum_bits)) - 1n);
        word = (word << BigInt(i)) | (word >> (BigInt(checksum_bits) - BigInt(i)));
        word &= (1n << BigInt(checksum_bits)) - 1n;
        checksum_result += word;
        code_int >>= BigInt(checksum_bits);
        i = (i + 1) % checksum_bits;
    };
    return checksum_result & ( (1n << BigInt(checksum_bits) ) - 1n );
}

// there's normally a check here to make sure this is the right size first
function encode(code_int) {
    var result = ""
    for (let i = 0; i < code_length; i++) {
        var ci = Number(BigInt(code_int) & BigInt(31));
        code_int = BigInt(code_int) >> BigInt(5);
        result += code_alphabet[ci];
    }
    return result;
}


function decode() {
    var code_string = document.querySelector('#decode_input').value;
    code_string = code_string.replaceAll("-", "");

    if (Number(code_string) == 0) {
        // don't decode 0 because this is invalid headcode
        // i have to handle this case manually because i was lazy with implementing checks
        decode_result.value = "Invalid headcode";
        return;
    }

    var code_int = BigInt(0);
    var pos = 0;
    for (let i = 0; i < code_string.length; i++) {
        if (!( code_alphabet.includes(code_string[i])) ) {
            decode_result.value = "Invalid headcode";
            return;
        }
        var alphabet_index = code_alphabet.search(code_string[i]);
        code_int |= BigInt(alphabet_index) << BigInt(pos);
        pos += 5;
    }

    var output_dict = {
        "version": 0,
        "pronouns": 0,
        "skin_color": 0,
        "hair_color": 0,
        "favorite_color": 0,
        "kayleigh": 0,
        "meredith": 0,
        "eugene": 0,
        "felix": 0,
        "viola": 0,
        "barkley": 0,
        "sunny": 0,
        "ianthe": 0,
        "starter_bansheep": 0,
        "starter_candevil": 0,
        "frankie": 0,
        "hoylake": 0,
        "kirby": 0,
        "vin": 0,
        "lenna": 0,
        "gwenivar": 0,
        "helia": 0,
        "merline": 0,
        "black_shuck": 0,
    };    

    pos = 0;
    for (const key in output_dict) {
        var bits_size = 1;
        if (key in dict_bit_sizes) {
            bits_size = dict_bit_sizes[key];
        }
        var key_value = (code_int >> BigInt(pos)) & ((1n << BigInt(bits_size)) - 1n);
        output_dict[key] = Number(key_value);
        pos += bits_size;
    }
    var precheck = code_int & ((1n << BigInt(pos)) - 1n);
    var chk = (code_int >> BigInt(pos)) & ((1n << BigInt(checksum_bits)) - 1n);
    if (Number(chk) != Number(checksum(precheck))) {
        decode_result.value = "Invalid headcode";
        return;
    }
    decode_result.value = JSON.stringify(output_dict, null, " ");
}

document.getElementById("inputs").addEventListener("change", function() {
        generate_headcode();
    });

document.getElementById("inputs").addEventListener("input[type='checkbox']", function() {
        generate_headcode();
    });

document.getElementById("decode_button").addEventListener("click", decode);

generate_headcode();