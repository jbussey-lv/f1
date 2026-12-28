import body from "../physics/body";
import LeverArm from "../physics/lever-arm";
import { Controller } from "../game/controller";
import Shape from "../shapes/abstract_shape";
import Rectangle from "../shapes/rectangle";
import Wheel from "./wheel";
import Vec from "../../vec";

export default class Cart extends body{

    controller: Controller;
    width: number           = 3;
    height: number          = 0.4;
    chasisMass: number      = 1000;
    engineMaxTorque: number = 1.0;
    engineMaxAngVel: number = Math.PI * 2;
    g: number               = 9.8;

    lastTime = 0;

    constructor(controller: Controller, position: Vec){
        super(position);
        this.controller = controller;
    }

    get throttle(): number {
        return this.controller.r2;
    }

    get brake(): number {
        return this.controller.l2;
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
        new Vec(-1.0, 0),
        true,
        true
    );

    frontWheel = new Wheel(
        new Vec(1.0,0),
        true,
        true
    );

    wheels = [this.backWheel];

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

    get drivenWheels(): Wheel[] {
        return this.wheels.filter(wheel => wheel.engineLinked)
    }

    get engAngVel(): number {

        const totalAngVel = this.drivenWheels.reduce(
            (sum, wheel) => sum += wheel.angVel,
            0
        );

        return totalAngVel / this.drivenWheels.length;
    }

    get perWheelEngTorq(): number {

        const throttleTorque = this.throttle * this.engineMaxTorque;
        
        return throttleTorque / this.drivenWheels.length;
    }

    get perWheelEngineBreaking(): number {

        const proportionOfMaxAngVel = this.engAngVel / this.engineMaxAngVel;

        const engineBrakingTorque = -1 * proportionOfMaxAngVel
                                       * this.engineMaxTorque;

        return engineBrakingTorque / this.wheels.length;
    }

    get perWheelNormalForce(): number {
        return this.mass * this.g / this.wheels.length;
    }

    update(timeStep: number): void {
        console.log(new Date().toISOString().slice(11, 23));

        const perWheelEngTorq = this.perWheelEngTorq;
        const perWheelEngBrake = this.perWheelEngineBreaking;
        const perWheelNormalForce = this.perWheelNormalForce;
        const brake = this.brake;

        this.wheels.forEach(wheel => {
            wheel.update(
                timeStep,
                perWheelNormalForce,
                perWheelEngTorq,
                perWheelEngBrake,
                brake
            );
        })
    }

}