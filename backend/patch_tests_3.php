<?php
$file1 = 'tests/Feature/ApiFlowTest.php';
$content1 = file_get_contents($file1);

$content1 = str_replace(
    "'recipient' => 'Wakil Dekan',",
    "'recipient' => 'Wakil Dekan',\n                'sender_name' => 'Fulan',\n                'sender_phone' => '08123456789',",
    $content1
);

file_put_contents($file1, $content1);
echo "Tests patched 3.\n";
