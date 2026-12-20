<?php

namespace App\Http\Controllers\Payment;

use App\Exceptions\DomainException;
use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function create(Request $request, PaymentService $payments)
    {
        $data = $request->validate(['amount_baht' => ['required', 'integer', 'min:1']]);
        $payment = $payments->createPromptPay($request->user(), $data['amount_baht'] * 100);

        return response()->json($this->view($payment), 201);
    }

    public function show(Request $request, int $id)
    {
        $payment = Payment::where('user_id', $request->user()->id)->findOrFail($id);
        if ($payment->status === 'pending' && $payment->gateway_reference) {
            app(PaymentService::class)->settle($payment->gateway_reference);
            $payment->refresh();
        }

        return response()->json($this->view($payment));
    }

    /** Gateway เรียกเข้ามา: ไม่มี session/CSRF ใช้ลายเซ็นแทน */
    public function webhook(Request $request, PaymentService $payments)
    {
        try {
            $result = $payments->handleWebhook($request->getContent(), $request->headers->all());
        } catch (DomainException $e) {
            if ($e->errorCode === 'invalid_signature') {
                return response()->json(['message' => 'invalid signature'], 401);
            }
            throw $e;
        }

        return response()->json(['result' => $result]);
    }

    private function view(Payment $p): array
    {
        return $p->only(['id', 'amount', 'status', 'qr_image_url', 'expires_at', 'paid_at']);
    }
}
