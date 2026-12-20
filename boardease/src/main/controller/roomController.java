package com.boardease.boardease.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;




@Controller
public class roomController {

    @GetMapping("/rooms")
    public String listRooms(Model model) {
        //model.addAttribute("rooms", roomService.findAll());
        return "rooms/list";   // matches templates/rooms/list.html
    }
    


}
