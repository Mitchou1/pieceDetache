<?php
namespace App\Shared;
use App\Reporting\ReadModel;
use Doctrine\DBAL\Connection;
use Symfony\Component\HttpFoundation\{JsonResponse,Request};
use Symfony\Component\HttpKernel\Attribute\AsController;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Uid\Uuid;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[AsController, Route('/api/v1',methods:['GET'])]
final class Api
{
    #[Route('/health')]
    public function health(): JsonResponse { return new JsonResponse(['data'=>['status'=>'ok']]); }
    #[Route('/ready')]
    public function ready(Connection $db): JsonResponse
    {
        try { $db->executeQuery('SELECT id FROM product_stock LIMIT 0'); }
        catch (\Throwable) { return new JsonResponse(null,503); }
        return $this->health();
    }
    #[Route('/{resource}',requirements:['resource'=>'me|companies|stores|warehouses|products|categories|brands|customers|suppliers|stocks|dashboard/summary'])]
    #[Route('/products/{id}',defaults:['resource'=>'products'])]
    public function read(Request $request,#[CurrentUser] UserInterface $user,ValidatorInterface $validator,ReadModel $model,string $resource,?string $id=null): JsonResponse
    {
        $q=$request->query;
        $page=new Page($q->getInt('page',1),$q->getInt('limit',25),$q->getString('q'),$q->getString('sort','asc'),$q->get('warehouse'),$q->get('category'));
        // Les UUID PostgreSQL historiques ne garantissent pas les bits de variante RFC.
        // Vérifier la forme canonique ici. ReadModel vérifie ensuite l'adhésion.
        $company=$request->headers->get('X-Company-Id','');
        if (count($validator->validate($page)) || ($id!==null&&!Uuid::isValid($id)) ||
            (!in_array($resource,['me','companies'],true)&&!preg_match('/\A[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\z/i', $company))) throw new BadRequestHttpException();
        return new JsonResponse(['data'=>$model->query($user->getUserIdentifier(),$company,$resource,$page,$id)]);
    }
}
