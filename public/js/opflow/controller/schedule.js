/**
 * /schedule.html page.
 */
define(['jquery', 'opflow/model/schedule', 'handlebars', 'text!opflow/view/schedule/app-content-header.html'], function($, schedule, hbr, template) {

    //will be used to trace the date along
    var showDate = new Date();
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        //PopulateDataTable();
        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);
        var context = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));

        $('#roomList').hide();

        $('#roomChecked').click(function(event) {   
            if(this.checked) {
                $('#roomList').show();
                getRoomList(1);
            }
        });

        $('#userChecked').click(function(event) {   
            if(this.checked) {
                $('#roomList').hide();
            }
        });

        //Using showDate, we check the day of the week, and populate the calendar on initilization
        showDate.loadDates();
        APIcall(1,1,1,showDate);

    };

    //When you click on a date, turn all others white, then active yellow
    //TODO: Call API from as well
    $('#sunday').click(function() {
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall(1,1,1,showDate.findDay(0));
        }
        else if(showDate.getDay() == 1){
            APIcall(1,1,1,showDate.findDay(-1));
        }
        else if(showDate.getDay() == 2){
            APIcall(1,1,1,showDate.findDay(-2));
        }
        else if(showDate.getDay() == 3){
            APIcall(1,1,1,showDate.findDay(-3));
        }
        else if(showDate.getDay() == 4){
            APIcall(1,1,1,showDate.findDay(-4));
        }
        else if(showDate.getDay() == 5){
            APIcall(1,1,1,showDate.findDay(-5));
        }
        else if(showDate.getDay() == 6){
            APIcall(1,1,1,showDate.findDay(-6));
        }
        
    });

    $('#monday').click(function() {
        $('#sunday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;
        
        if(showDate.getDay() == 0){
            APIcall(1,1,1,showDate.findDay(1));
        }
        else if(showDate.getDay() == 1){
            APIcall(1,1,1,showDate.findDay(0));
        }
        else if(showDate.getDay() == 2){
            APIcall(1,1,1,showDate.findDay(-1));
        }
        else if(showDate.getDay() == 3){
            APIcall(1,1,1,showDate.findDay(-2));
        }
        else if(showDate.getDay() == 4){
            APIcall(1,1,1,showDate.findDay(-3));
        }
        else if(showDate.getDay() == 5){
            APIcall(1,1,1,showDate.findDay(-4));
        }
        else if(showDate.getDay() == 6){
            APIcall(1,1,1,showDate.findDay(-5));
        }
    });

    $('#tuesday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall(1,1,1,showDate.findDay(2));
        }
        else if(showDate.getDay() == 1){
            APIcall(1,1,1,showDate.findDay(1));
        }
        else if(showDate.getDay() == 2){
            APIcall(1,1,1,showDate.findDay(0));
        }
        else if(showDate.getDay() == 3){
            APIcall(1,1,1,showDate.findDay(-1));
        }
        else if(showDate.getDay() == 4){
            APIcall(1,1,1,showDate.findDay(-2));
        }
        else if(showDate.getDay() == 5){
            APIcall(1,1,1,showDate.findDay(-3));
        }
        else if(showDate.getDay() == 6){
            APIcall(1,1,1,showDate.findDay(-4));
        }
    });

    $('#wednesday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall(1,1,1,showDate.findDay(3));
        }
        else if(showDate.getDay() == 1){
            APIcall(1,1,1,showDate.findDay(2));
        }
        else if(showDate.getDay() == 2){
            APIcall(1,1,1,showDate.findDay(1));
        }
        else if(showDate.getDay() == 3){
            APIcall(1,1,1,showDate.findDay(0));
        }
        else if(showDate.getDay() == 4){
            APIcall(1,1,1,showDate.findDay(-1));
        }
        else if(showDate.getDay() == 5){
            APIcall(1,1,1,showDate.findDay(-2));
        }
        else if(showDate.getDay() == 6){
            APIcall(1,1,1,showDate.findDay(-3));
        }
    });

    $('#thursday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall(1,1,1,showDate.findDay(4));
        }
        else if(showDate.getDay() == 1){
            APIcall(1,1,1,showDate.findDay(3));
        }
        else if(showDate.getDay() == 2){
            APIcall(1,1,1,showDate.findDay(2));
        }
        else if(showDate.getDay() == 3){
            APIcall(1,1,1,showDate.findDay(1));
        }
        else if(showDate.getDay() == 4){
            APIcall(1,1,1,showDate.findDay(0));
        }
        else if(showDate.getDay() == 5){
            APIcall(1,1,1,showDate.findDay(-1));
        }
        else if(showDate.getDay() == 6){
            APIcall(1,1,1,showDate.findDay(-2));
        }
    });

    $('#friday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall(1,1,1,showDate.findDay(5));
        }
        else if(showDate.getDay() == 1){
            APIcall(1,1,1,showDate.findDay(4));
        }
        else if(showDate.getDay() == 2){
            APIcall(1,1,1,showDate.findDay(3));
        }
        else if(showDate.getDay() == 3){
            APIcall(1,1,1,showDate.findDay(2));
        }
        else if(showDate.getDay() == 4){
            APIcall(1,1,1,showDate.findDay(1));
        }
        else if(showDate.getDay() == 5){
            APIcall(1,1,1,showDate.findDay(0));
        }
        else if(showDate.getDay() == 6){
            APIcall(1,1,1,showDate.findDay(-1));
        }
    });

    $('#saturday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall(1,1,1,showDate.findDay(6));
        }
        else if(showDate.getDay() == 1){
            APIcall(1,1,1,showDate.findDay(5));
        }
        else if(showDate.getDay() == 2){
            APIcall(1,1,1,showDate.findDay(4));
        }
        else if(showDate.getDay() == 3){
            APIcall(1,1,1,showDate.findDay(3));
        }
        else if(showDate.getDay() == 4){
            APIcall(1,1,1,showDate.findDay(2));
        }
        else if(showDate.getDay() == 5){
            APIcall(1,1,1,showDate.findDay(1));
        }
        else if(showDate.getDay() == 6){
            APIcall(1,1,1,showDate.findDay(0));
        }
    });

    $('#backWeek').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        showDate = showDate.subtractWeek();
        showDate.loadDates();
    });

    $('#nextWeek').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white'); 
        showDate = showDate.addWeek();
        showDate.loadDates();
    });

    //Grab the day and add days for next button
    Date.prototype.addDays = function(daysToAdd) {
        var dat = new Date(this.valueOf());
        dat.setDate(dat.getDate() + daysToAdd);
        var dateNumber = dat.getDate();
        return dateNumber;
    }

    Date.prototype.addWeek = function() {
        var dat = new Date(this.valueOf());
        dat.setDate(dat.getDate() + 7);
        return dat;
    }

    Date.prototype.subtractWeek = function() {
        var dat = new Date(this.valueOf());
        dat.setDate(dat.getDate() - 7);
        return dat;
    }

    Date.prototype.findDay = function(daysToAdd) {
        var dat = new Date(this.valueOf());
        dat.setDate(dat.getDate() + daysToAdd);
        return dat;
    }

      Date.prototype.loadDates = function(){
        //Grab months and year automatically to apply to page, need to list them out in an array or they won't appear in words
        var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
        $('#month').html(months[this.getMonth()]);
        $('#year').html(this.getFullYear());

        var highlightTodaysDate = new Date();

        //set all elements in table to not bold, just in case they were set to bold already
        $('#sunday').css('font-weight', '');
        $('#monday').css('font-weight', '');
        $('#tuesday').css('font-weight', '');
        $('#wednesday').css('font-weight', '');
        $('#thursday').css('font-weight', '');
        $('#friday').css('font-weight', '');
        $('#saturday').css('font-weight', '');



        switch (this.getDay()) {
            case 0:
                if(highlightTodaysDate.getMonth() == this.getMonth() && highlightTodaysDate.getDate() == this.getDate()  ){
                    $('#sunday').css('font-weight', 'Bold');
                    $('#sunday').css('background', 'yellow');
                }
                
                $('#sundayDay').html(showDate.addDays(0)); //could also be $('#sundayDay').html(showDate.getDate());
                $('#mondayDay').html(showDate.addDays(1)); 
                $('#tuesdayDay').html(showDate.addDays(2)); 
                $('#wednesdayDay').html(showDate.addDays(3)); 
                $('#thursdayDay').html(showDate.addDays(4)); 
                $('#fridayDay').html(showDate.addDays(5)); 
                $('#saturdayDay').html(showDate.addDays(6));
                break;
            case 1:
                if(highlightTodaysDate.getMonth() == this.getMonth() && highlightTodaysDate.getDate() == this.getDate()  ){
                    $('#monday').css('font-weight', 'Bold');
                    $('#monday').css('background', 'yellow');
                }

                $('#sundayDay').html(showDate.addDays(-1));
                $('#mondayDay').html(showDate.addDays(0)); //could also be $('#mondayDay').html(showDate.getDate());
                $('#tuesdayDay').html(showDate.addDays(1)); 
                $('#wednesdayDay').html(showDate.addDays(2)); 
                $('#thursdayDay').html(showDate.addDays(3)); 
                $('#fridayDay').html(showDate.addDays(4)); 
                $('#saturdayDay').html(showDate.addDays(5));
                break;
            case 2:
                if(highlightTodaysDate.getMonth() == this.getMonth() && highlightTodaysDate.getDate() == this.getDate()  ){
                    $('#tuesday').css('font-weight', 'Bold');
                    $('#tuesday').css('background', 'yellow');
                }


                $('#sundayDay').html(showDate.addDays(-2));
                $('#mondayDay').html(showDate.addDays(-1));
                $('#tuesdayDay').html(showDate.addDays(0)); //could also be $('#tuesdayDay').html(showDate.getDate());
                $('#wednesdayDay').html(showDate.addDays(1)); 
                $('#thursdayDay').html(showDate.addDays(2)); 
                $('#fridayDay').html(showDate.addDays(3)); 
                $('#saturdayDay').html(showDate.addDays(4));
                break;
            case 3:
                if(highlightTodaysDate.getMonth() == this.getMonth() && highlightTodaysDate.getDate() == this.getDate()  ){
                    $('#wednesday').css('font-weight', 'Bold');
                    $('#wednesday').css('background', 'yellow');
                }


                $('#sundayDay').html(showDate.addDays(-3));
                $('#mondayDay').html(showDate.addDays(-2));
                $('#tuesdayDay').html(showDate.addDays(-1));
                $('#wednesdayDay').html(showDate.addDays(0)); //could also be $('#wednesdayDay').html(showDate.getDate());
                $('#thursdayDay').html(showDate.addDays(1)); 
                $('#fridayDay').html(showDate.addDays(2)); 
                $('#saturdayDay').html(showDate.addDays(3));
                break;
            case 4:
                if(highlightTodaysDate.getMonth() == this.getMonth() && highlightTodaysDate.getDate() == this.getDate()  ){
                    $('#thursday').css('font-weight', 'Bold');
                    $('#thursday').css('background', 'yellow');
                }


                $('#sundayDay').html(showDate.addDays(-4));
                $('#mondayDay').html(showDate.addDays(-3));
                $('#tuesdayDay').html(showDate.addDays(-2));
                $('#wednesdayDay').html(showDate.addDays(-1));
                $('#thursdayDay').html(showDate.addDays(0)); //could also be $('#thursdayDay').html(showDate.getDate());
                $('#fridayDay').html(showDate.addDays(1)); 
                $('#saturdayDay').html(showDate.addDays(2)); 
                break;
            case 5:
                if(highlightTodaysDate.getMonth() == this.getMonth() && highlightTodaysDate.getDate() == this.getDate()  ){
                    $('#friday').css('font-weight', 'Bold');
                    $('#friday').css('background', 'yellow');
                }

                $('#sundayDay').html(showDate.addDays(-5));
                $('#mondayDay').html(showDate.addDays(-4));
                $('#tuesdayDay').html(showDate.addDays(-3));
                $('#wednesdayDay').html(showDate.addDays(-2));
                $('#thursdayDay').html(showDate.addDays(-1));
                $('#fridayDay').html(showDate.addDays(0)); //could also be $('#fridayDay').html(showDate.getDate());
                $('#saturdayDay').html(showDate.addDays(1));
                break;
            case 6:
                if(highlightTodaysDate.getMonth() == this.getMonth() && highlightTodaysDate.getDate() == this.getDate()  ){
                    $('#saturday').css('font-weight', 'Bold');
                    $('#saturday').css('background', 'yellow');
                }

                $('#sundayDay').html(showDate.addDays(-6));
                $('#mondayDay').html(showDate.addDays(-5));
                $('#tuesdayDay').html(showDate.addDays(-4));
                $('#wednesdayDay').html(showDate.addDays(-3));
                $('#thursdayDay').html(showDate.addDays(-2));
                $('#fridayDay').html(showDate.addDays(-1)); 
                $('#saturdayDay').html(showDate.addDays(0)); //could also be $('#saturdayDay').html(showDate.getDate());
                break;
        }
     }

     //API Calls below

     function APIcall(userId, providerId, locationId, scheduleDate){
        //Have to format into datetime for db: YYYY-MM-DDT00:00:00
        var dateParm = scheduleDate.getFullYear() + '-' + (scheduleDate.getMonth()+1) + '-' + scheduleDate.getDate() + 'T00:00:00';
        
        //alert(dateParm);
        if($('#' + 'roomChecked').is(":checked")){
            var url = `/api/Surgery/RoomSchedule?roomId=${userId}&providerId=${providerId}&locationId=${locationId}&scheduleDate=${dateParm}`;
        }
        else{
            var url = `/api/Surgery/cases?userId=${userId}&providerId=${providerId}&locationId=${locationId}&scheduleDate=${dateParm}`;
        }

        
    
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                console.log(data);
                populateSchedule(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }

    function populateSchedule(data){
        $("#activeTable td").remove();
        $("#openTable td").remove(); 
         
        //run through and check if active, and write that out, or inactive, and write that out
        $.each(data, function (i, item) {
            var patientInfo = getPatientInfo(item.PatientID);
            if(item.SurgeryStatus == "A"){
                var Aname = new Option(patientInfo.Initials).innerHTML;
                var ATime = new Option(item.ScheduleTime).innerHTML;
                var ALocation = new Option(item.LocationID).innerHTML;
                var ARoom = new Option(item.RoomDescription).innerHTML;
                var AAge = calculateAge(new Option(patientInfo.BirthDate).innerHTML);
                var AGender = new Option(patientInfo.Gender).innerHTML;
                var AFlow = new Option(item.FlowStepDescription).innerHTML;
                var ABundle = new Option(item.BundleDescription).innerHTML;
                var ADescription = new Option(item.ProcedureDescription).innerHTML;

                $("#activeTable").append("<tr class='gradeX' style='background-color:lightgray;'> <td>" + patientInfo.Initials + "</td><td>" + ATime + "</td><td>" + ALocation + "</td><td>" + ARoom + "</td><td>" + AAge + "</td><td>" + AGender + "</td><td>" + AFlow + "</td><td>" + ABundle + "</td><td>" + ADescription + "</td><td> <a href='debrief.html' class='btn btn-warning' role='button'>DEBRIEF</a></td>");

            }
            else if(item.SurgeryStatus == "O"){ 
                var OName = new Option(patientInfo.Initials).innerHTML;
                var OTime = new Option(item.ScheduleTime).innerHTML;
                var OLocation = new Option(item.LocationID).innerHTML;
                var ORoom = new Option(item.RoomDescription).innerHTML;
                var OAge = calculateAge(new Option(patientInfo.BirthDate).innerHTML);
                var OGender = new Option(patientInfo.Gender).innerHTML;
                var OPrefCard = "<i class='fa fa-check-square-o' style='font-size:20px;color:green'></i>";
                var OAlerts = "<i class='fa fa-exclamation' style='font-size:20px;color:red'></i>";
                //var ODelays = "Delayed: " + item.EstDelayMinutes + " minutes";
                var ODelays = "<i class='fa fa-check-square-o' style='font-size:20px;color:green'></i>"
                var OBundleDescription = new Option(item.BundleDescription).innerHTML;
                var ODescription = new Option(item.ProcedureDescription).innerHTML;

                $("#openTable").append("<tr class='clickable'><td>" + OName + "</td><td>" + OTime + "</td><td>" + OLocation + "</td><td>" + ORoom + "</td><td>" + OAge + "</td><td>" + OGender + "</td><td>" + OPrefCard + "</td><td>" + OAlerts + "</td><td>" + ODelays + "</td><td>" + OBundleDescription + "</td><td>" + ODescription + "</td></a>");

            }
        });
    }

    function getPatientInfo(patientId){
         //First we have to do another API call to get the patientInfo.
         var url = `/api/Patient?patientId=${patientId}`;
         var result;
         $.ajax
         ({
             url : 'https://opflowservice.azurewebsites.net' + url,
             async: false,
             type : 'GET',
             dataType : 'json',
             headers: {
                 "Authorization": "Bearer " + localStorage.access_token
             },
             success : function(data) {
                 result = data;
             },
             error: function (xhr, ajaxOptions, thrownError) {
                 var errMsg = '';
                 var textReponse = JSON.parse(xhr.responseText);
                 var textReponseText = textReponse.Message;
                 errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
            
             }
         });
         return result;
    }


    function getRoomList(locationId){
        //alert(locationId);
        //First we have to do another API call to get the patientInfo.
        var url = `/api/Room?locationId=${locationId}`;
        var result;
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                PopulateRoomDropDown(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
   }



    function PopulateRoomDropDown(data) {
        $('#roomList').empty();
        $.each(data, function (i, item) {
            $('#roomList').append($('<option>', { 
                value: item.RoomID,
                text : item.RoomDescription 
            }));
        });
    }

    //TODO: Calculate Age of Patient, could also just use the "BirthDate" from the Stored Proc and calculate with today's date
    function calculateAge(birthday) { 
        var today = new Date();
        var birthYear = birthday.substring(0,4);
        var birthMonth = birthday.substring(5,7);
        var birthDate = birthday.substring(8,10);
        var age;
        if(today.getMonth() < birthMonth){ //not had birthday yet, subtract one
            age = (today.getFullYear() - birthYear) - "1";
        }
        if(today.getMonth() > birthMonth){ //had their birthday this year, leave subtraction
            age = (today.getFullYear() - birthYear);
        }
        if(today.getMonth() - birthMonth == 0){ //if the current month is their birthmonth
            if(today.getDate() < birthDate){
                age = (today.getFullYear() - birthYear) - "1";
            }
            else{
                age = (today.getFullYear() - birthYear)
            }
        }
        return age;
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});