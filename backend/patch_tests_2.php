<?php

$file1 = 'tests/Feature/ApiFlowTest.php';
$content1 = file_get_contents($file1);

// Fix in test_sekre_can_review_and_approve_letter_with_auto_number
$content1 = str_replace(
    "'recipient' => 'Dekan SV',",
    "'recipient' => 'Dekan SV',\n                'sender_name' => 'Budi',\n                'sender_phone' => '08123456789',",
    $content1
);

// Fix in test_sekre_cannot_review_other_division_letter
$content1 = str_replace(
    "'recipient' => 'Sponsor',",
    "'recipient' => 'Sponsor',\n                'sender_name' => 'Fulan',\n                'sender_phone' => '08123456789',",
    $content1
);

file_put_contents($file1, $content1);

echo "Tests patched again.\n";
