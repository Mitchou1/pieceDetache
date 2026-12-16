<?php
return array_fill_keys([
 Symfony\Bundle\FrameworkBundle\FrameworkBundle::class,
 Symfony\Bundle\SecurityBundle\SecurityBundle::class,
 Doctrine\Bundle\DoctrineBundle\DoctrineBundle::class,
 Doctrine\Bundle\MigrationsBundle\DoctrineMigrationsBundle::class
], ['all'=>true]);
