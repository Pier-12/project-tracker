<?php

namespace App\Tests\Api;

use App\Tests\ApiWebTestCase;

final class AuthTest extends ApiWebTestCase
{
    public function testRegisterCreatesAnAccount(): void
    {
        $data = $this->api('POST', '/api/register', [
            'email' => 'new@example.com',
            'name' => 'Nouvel utilisateur',
            'password' => self::PASSWORD,
        ]);

        $this->assertStatus(201);
        $this->assertSame('new@example.com', $data['email']);
    }

    public function testRegisterRejectsDuplicateEmail(): void
    {
        $this->createUser('dup@example.com');

        $this->api('POST', '/api/register', [
            'email' => 'dup@example.com',
            'name' => 'Doublon',
            'password' => self::PASSWORD,
        ]);

        $this->assertStatus(409);
    }

    public function testRegisterRejectsInvalidEmail(): void
    {
        $this->api('POST', '/api/register', [
            'email' => 'pas-un-email',
            'name' => 'Test',
            'password' => self::PASSWORD,
        ]);

        $this->assertStatus(422);
    }

    public function testRegisterRejectsShortPassword(): void
    {
        $this->api('POST', '/api/register', [
            'email' => 'short@example.com',
            'name' => 'Test',
            'password' => '1234',
        ]);

        $this->assertStatus(422);
    }

    public function testLoginReturnsTokenAndRefreshToken(): void
    {
        $user = $this->createUser('login@example.com');

        $data = $this->api('POST', '/api/login', [
            'email' => $user->getEmail(),
            'password' => self::PASSWORD,
        ]);

        $this->assertStatus(200);
        $this->assertArrayHasKey('token', $data);
        $this->assertArrayHasKey('refresh_token', $data);
    }

    public function testLoginRejectsWrongPassword(): void
    {
        $user = $this->createUser('wrong@example.com');

        $this->api('POST', '/api/login', [
            'email' => $user->getEmail(),
            'password' => 'mauvais-mot-de-passe',
        ]);

        $this->assertStatus(401);
    }

    public function testProtectedRoutesRequireAToken(): void
    {
        $this->api('GET', '/api/projects');
        $this->assertStatus(401);

        $this->api('GET', '/api/tasks');
        $this->assertStatus(401);

        $this->api('GET', '/api/stats');
        $this->assertStatus(401);
    }

    public function testRefreshTokenGivesANewToken(): void
    {
        $user = $this->createUser('refresh@example.com');
        $login = $this->api('POST', '/api/login', [
            'email' => $user->getEmail(),
            'password' => self::PASSWORD,
        ]);

        $data = $this->api('POST', '/api/token/refresh', [
            'refresh_token' => $login['refresh_token'],
        ]);

        $this->assertStatus(200);
        $this->assertArrayHasKey('token', $data);
    }
}