<?php
require dirname(__DIR__).'/vendor/autoload.php';
$kernel=new App\Kernel(getenv('APP_ENV') ?: 'dev',false);
$request=Symfony\Component\HttpFoundation\Request::createFromGlobals();
$response=$kernel->handle($request);
$response->send();
$kernel->terminate($request,$response);
