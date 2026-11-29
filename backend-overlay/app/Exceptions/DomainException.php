<?php

namespace App\Exceptions;

use RuntimeException;

/** ข้อผิดพลาดตามกติกาธุรกิจ แปลงเป็น JSON 422 อัตโนมัติ */
class DomainException extends RuntimeException
{
    public function __construct(string $message, public readonly string $errorCode = 'domain_error')
    {
        parent::__construct($message);
    }

    public function render($request)
    {
        return response()->json(['message' => $this->getMessage(), 'code' => $this->errorCode], 422);
    }
}
