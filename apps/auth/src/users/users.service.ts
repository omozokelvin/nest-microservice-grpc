import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import {
  CreateUserDto,
  PaginationDto,
  UpdateUserDto,
  User,
  Users,
} from '@app/common';
import { Observable, Subject } from 'rxjs';
import { randomUUID } from 'crypto';

@Injectable()
export class UsersService implements OnModuleInit {
  onModuleInit() {
    for (let i = 0; i <= 100; i++) {
      this.create({
        username: randomUUID(),
        password: randomUUID(),
        age: 0,
      });
    }
  }

  private readonly users: User[] = [];

  create(createUserDto: CreateUserDto): User {
    const user: User = {
      ...createUserDto,
      subscribed: false,
      socialMedia: {},
      id: randomUUID(),
    };

    this.users.push(user);

    return user;
  }

  findAll(): Users {
    return {
      users: this.users,
    };
  }

  findOne(id: string): User {
    return this.users.find((user) => user.id === id)!;
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updateUserDto,
    };

    return this.users[userIndex];
  }

  remove(id: string) {
    const userIndex = this.users.findIndex((user) => user.id === id);

    if (userIndex === -1) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return this.users.splice(userIndex, 1)[0];
  }

  queryUsers(request: Observable<PaginationDto>) {
    const subject = new Subject<Users>();

    const onNext = (paginationDto: PaginationDto) => {
      const start = paginationDto.page * paginationDto.skip;

      subject.next({
        users: this.users.slice(start, start + paginationDto.skip),
      });
    };

    const onComplete = () => {
      subject.complete();
    };

    request.subscribe({
      next: onNext,
      complete: onComplete,
    });

    return subject.asObservable();
  }
}
