<?php
namespace App\Shared;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpFoundation\JsonResponse;

final class Errors
{
    #[AsEventListener(priority:-20)]
    public function exception(ExceptionEvent $event): void
    {
        $e=$event->getThrowable();
        $event->setResponse(new JsonResponse(null,$e instanceof HttpExceptionInterface?$e->getStatusCode():500));
    }
    #[AsEventListener]
    public function response(ResponseEvent $event): void
    {
        $status=$event->getResponse()->getStatusCode();
        if ($status>=400) {
            $response=new JsonResponse(['error'=>['status'=>$status,'message'=>JsonResponse::$statusTexts[$status]??'Error']],$status);
            if ($status===401) $response->headers->set('WWW-Authenticate','Bearer');
            $event->setResponse($response);
        }
        $event->getResponse()->headers->set('Cache-Control','private, no-store');
    }
}
