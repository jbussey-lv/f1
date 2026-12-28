import body from "../physics/body";
import LeverArm from "../physics/lever-arm";
import { Controller } from "../game/controller";
import Shape from "../shapes/abstract_shape";
import Rectangle from "../shapes/rectangle";
import Wheel from "./wheel";
import Vec from "../../vec";

export default class Cart extends body{

    controller: Controller;
    width: number           = 2;
    height: number          = 0.4;
    chasisMass: number      = 700;
    engineMaxTorque: number = 200;
    engineMaxAngVel: number = 20;
    g: number               = 9.8;

    constructor(controller: Controller, position: Vec){
        super(position);
        this.controller = controller;
    }

    get throttle(): number {
        return this.controller.r1;
    }

    get brake(): number {
        return this.controller.l1;
    }

    chasis: Rectangle = new Rectangle(
        this.width,
        this.height,
        new Vec(0, 0),
        this.chasisMass,
        0, 
        "lightblue"
    );

    backWheel = new Wheel(
        new Vec(-0.6, 0),
        true,
        true
    );

    frontWheel = new Wheel(
        new Vec(0.6,0),
        true,
        true
    );

    wheels = [this.backWheel, this.frontWheel];

    get shapes(): Shape[] {
        return [
            this.chasis,
            ...this.wheels
        ]
    }

    get leverArms(): LeverArm[] {
        return this.wheels.map(wheel => {
            const absPos = this.getAbsolutePosition(wheel.position);
            const disp = absPos.subtract(this.position);
            return new LeverArm(
                disp,
                Vec.fromXandY(wheel.bristleForce, 0)
            )
        });
    }

    get engAngVel(): number {
        let totalAngVel = 0;
        let drivenWheelCount = 0;

        this.wheels.forEach(wheel => {
            if(wheel.engineLinked){
                totalAngVel += wheel.angVel;
                drivenWheelCount += 1;
            }
        });

        return totalAngVel / drivenWheelCount;
    }

    get perWheelEngTorq(): number {

        const throttleTorque = this.throttle * this.engineMaxTorque;
        const engineBraking = (this.engAngVel / this.engineMaxAngVel) * this.engineMaxTorque;

        return (throttleTorque - engineBraking) / this.wheels.length;
    }

    get perWheelNormalForce(): number {
        return this.mass * this.g / this.wheels.length;
    }

    update(timeStep: number): void {

        const perWheelEngTorq = this.perWheelEngTorq;
        const perWheelNormalForce = this.perWheelNormalForce;
        const brake = this.brake;

        this.wheels.forEach(wheel => {
            wheel.update(
                timeStep,
                perWheelNormalForce,
                perWheelEngTorq,
                brake
            );
        })
    }

}