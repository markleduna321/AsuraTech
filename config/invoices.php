<?php

return [

    /*
    | Sender shown on invoice emails (greeting sign-off).
    */
    'sender_name' => env('INVOICE_SENDER_NAME', 'Mark Harvey Leduna'),

    'currency' => 'PHP',

    /*
    | Settlement options listed on every invoice.
    */
    'payment_methods' => [
        ['label' => 'GCash', 'name' => 'Mark Harvey Leduna', 'field' => 'Number', 'value' => '09959822419'],
        ['label' => 'Maya', 'name' => 'Mark Harvey Leduna', 'field' => 'Number', 'value' => '09959822419'],
        ['label' => 'BDO Transfer', 'name' => 'Mark Harvey Leduna', 'field' => 'Account', 'value' => '003080313873'],
        ['label' => 'UnionBank', 'name' => 'Mark Harvey Leduna', 'field' => 'Account', 'value' => '1093 3234 6544'],
    ],

    'logo_path' => public_path('images/logo-transparent.png'),

];
