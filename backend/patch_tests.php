<?php

$file1 = 'tests/Feature/ApiFlowTest.php';
$content1 = file_get_contents($file1);

// Add sender_name and sender_phone to LetterRequest test
$content1 = str_replace(
    "'recipient' => 'Dekan Sekolah Vokasi',",
    "'recipient' => 'Dekan Sekolah Vokasi',\n                'sender_name' => 'Budi',\n                'sender_phone' => '08123456789',",
    $content1
);

// Add pic_name and pic_phone to Proposal test
$content1 = str_replace(
    "'type' => 'proposal',",
    "'type' => 'proposal',\n                'pic_name' => 'Andi',\n                'pic_phone' => '08123456789',",
    $content1
);

file_put_contents($file1, $content1);

$file2 = 'tests/Feature/Phase2ApiFlowTest.php';
$content2 = file_get_contents($file2);

// Fix target_audience to valid lowercase, and add pic_name/pic_phone to Activity Permit
$content2 = str_replace("'target_audience' => 'Masyarakat Desa'", "'target_audience' => 'public'", $content2);
$content2 = str_replace("'target_audience' => 'Internal'", "'target_audience' => 'internal'", $content2);

// Add pic_name and pic_phone to Signature Request test
$content2 = str_replace(
    "'document_type' => 'lembar_pengesahan',",
    "'document_type' => 'lembar_pengesahan',\n            'pic_name' => 'Siti',\n            'pic_phone' => '08123456789',",
    $content2
);

file_put_contents($file2, $content2);

echo "Tests patched.\n";
