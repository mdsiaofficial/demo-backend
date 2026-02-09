import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Division } from "./division";
import { Subdistrict } from "./subdistrict";

@Entity("districts")
export class District {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  bn_name!: string;

  // Relationship with Division entity
  @ManyToOne(() => Division, (division) => division.districts, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "division_id" }) // Explicit join column
  division!: Division;

  @OneToMany(() => Subdistrict, (subdistrict) => subdistrict.district, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  subdistricts!: Subdistrict[];

  @Column({ nullable: true })
  latitude!: string;

  @Column({ nullable: true })
  longitude!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
