<?php

namespace App\Contracts;

interface BookingDateLock
{
    public function lockSchedulingChanges(): void;

    public function lock(string $date): void;
}
