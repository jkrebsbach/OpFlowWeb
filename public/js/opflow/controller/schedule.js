/**
 * /schedule.html page.
 */
define(['jquery', 'opflow/model/schedule', 'handlebars', 'text!opflow/view/schedule/app-content-header.html'], function($, schedule, hbr, template) {

    //will be used to trace the date along
    var showDate = new Date();
    var selectedDay = "";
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

        $('#roomList').on('change', function() {
            if(selectedDay == "sunday"){
                $("#sunday").click()
            }
            if(selectedDay == "monday"){
                $("#monday").click()
            }
            if(selectedDay == "tuesday"){
                $("#tuesday").click()
            }
            if(selectedDay == "wednesday"){
                $("#wednesday").click()
            }
            if(selectedDay == "thursday"){
                $("#thursday").click()
            }
            if(selectedDay == "friday"){
                $("#friday").click()
            }
            if(selectedDay == "saturday"){
                $("#saturday").click()
            }
          })

        $('#userChecked').click(function(event) {   
            if(this.checked) {
                $('#roomList').hide();
                if(selectedDay == "sunday"){
                    $("#sunday").click()
                }
                if(selectedDay == "monday"){
                    $("#monday").click()
                }
                if(selectedDay == "tuesday"){
                    $("#tuesday").click()
                }
                if(selectedDay == "wednesday"){
                    $("#wednesday").click()
                }
                if(selectedDay == "thursday"){
                    $("#thursday").click()
                }
                if(selectedDay == "friday"){
                    $("#friday").click()
                }
                if(selectedDay == "saturday"){
                    $("#saturday").click()
                }
            }
        });

        //Using showDate, we check the day of the week, and populate the calendar on initilization
        showDate.loadDates();
        APIcall($('#roomList').val(),showDate);

    };

    //When you click on a date, turn all others white, then active yellow
    //TODO: Call API from as well
    $('#sunday').click(function() {
        selectedDay = "sunday";
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');
        


        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall($('#roomList').val(),showDate.findDay(0));
        }
        else if(showDate.getDay() == 1){
            APIcall($('#roomList').val(),showDate.findDay(-1));
        }
        else if(showDate.getDay() == 2){
            APIcall($('#roomList').val(),showDate.findDay(-2));
        }
        else if(showDate.getDay() == 3){
            APIcall($('#roomList').val(),showDate.findDay(-3));
        }
        else if(showDate.getDay() == 4){
            APIcall($('#roomList').val(),showDate.findDay(-4));
        }
        else if(showDate.getDay() == 5){
            APIcall($('#roomList').val(),showDate.findDay(-5));
        }
        else if(showDate.getDay() == 6){
            APIcall($('#roomList').val(),showDate.findDay(-6));
        }
        
    });

    $('#monday').click(function() {
        selectedDay = "monday";
        $('#sunday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;
        
        if(showDate.getDay() == 0){
            APIcall($('#roomList').val(),showDate.findDay(1));
        }
        else if(showDate.getDay() == 1){
            APIcall($('#roomList').val(),showDate.findDay(0));
        }
        else if(showDate.getDay() == 2){
            APIcall($('#roomList').val(),showDate.findDay(-1));
        }
        else if(showDate.getDay() == 3){
            APIcall($('#roomList').val(),showDate.findDay(-2));
        }
        else if(showDate.getDay() == 4){
            APIcall($('#roomList').val(),showDate.findDay(-3));
        }
        else if(showDate.getDay() == 5){
            APIcall($('#roomList').val(),showDate.findDay(-4));
        }
        else if(showDate.getDay() == 6){
            APIcall($('#roomList').val(),showDate.findDay(-5));
        }
    });

    $('#tuesday').click(function() {
        selectedDay = "tuesday";
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall($('#roomList').val(),showDate.findDay(2));
        }
        else if(showDate.getDay() == 1){
            APIcall($('#roomList').val(),showDate.findDay(1));
        }
        else if(showDate.getDay() == 2){
            APIcall($('#roomList').val(),showDate.findDay(0));
        }
        else if(showDate.getDay() == 3){
            APIcall($('#roomList').val(),showDate.findDay(-1));
        }
        else if(showDate.getDay() == 4){
            APIcall($('#roomList').val(),showDate.findDay(-2));
        }
        else if(showDate.getDay() == 5){
            APIcall($('#roomList').val(),showDate.findDay(-3));
        }
        else if(showDate.getDay() == 6){
            APIcall($('#roomList').val(),showDate.findDay(-4));
        }
    });

    $('#wednesday').click(function() {
        selectedDay = "wednesday";
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall($('#roomList').val(),showDate.findDay(3));
        }
        else if(showDate.getDay() == 1){
            APIcall($('#roomList').val(),showDate.findDay(2));
        }
        else if(showDate.getDay() == 2){
            APIcall($('#roomList').val(),showDate.findDay(1));
        }
        else if(showDate.getDay() == 3){
            APIcall($('#roomList').val(),showDate.findDay(0));
        }
        else if(showDate.getDay() == 4){
            APIcall($('#roomList').val(),showDate.findDay(-1));
        }
        else if(showDate.getDay() == 5){
            APIcall($('#roomList').val(),showDate.findDay(-2));
        }
        else if(showDate.getDay() == 6){
            APIcall($('#roomList').val(),showDate.findDay(-3));
        }
    });

    $('#thursday').click(function() {
        selectedDay = "thursday";
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall($('#roomList').val(),showDate.findDay(4));
        }
        else if(showDate.getDay() == 1){
            APIcall($('#roomList').val(),showDate.findDay(3));
        }
        else if(showDate.getDay() == 2){
            APIcall($('#roomList').val(),showDate.findDay(2));
        }
        else if(showDate.getDay() == 3){
            APIcall($('#roomList').val(),showDate.findDay(1));
        }
        else if(showDate.getDay() == 4){
            APIcall($('#roomList').val(),showDate.findDay(0));
        }
        else if(showDate.getDay() == 5){
            APIcall($('#roomList').val(),showDate.findDay(-1));
        }
        else if(showDate.getDay() == 6){
            APIcall($('#roomList').val(),showDate.findDay(-2));
        }
    });

    $('#friday').click(function() {
        selectedDay = "friday";
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall($('#roomList').val(),showDate.findDay(5));
        }
        else if(showDate.getDay() == 1){
            APIcall($('#roomList').val(),showDate.findDay(4));
        }
        else if(showDate.getDay() == 2){
            APIcall($('#roomList').val(),showDate.findDay(3));
        }
        else if(showDate.getDay() == 3){
            APIcall($('#roomList').val(),showDate.findDay(2));
        }
        else if(showDate.getDay() == 4){
            APIcall($('#roomList').val(),showDate.findDay(1));
        }
        else if(showDate.getDay() == 5){
            APIcall($('#roomList').val(),showDate.findDay(0));
        }
        else if(showDate.getDay() == 6){
            APIcall($('#roomList').val(),showDate.findDay(-1));
        }
    });

    $('#saturday').click(function() {
        selectedDay = "saturday";
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $(this).css('background', 'yellow');

        var tempDate = showDate;

        if(showDate.getDay() == 0){
            APIcall($('#roomList').val(),showDate.findDay(6));
        }
        else if(showDate.getDay() == 1){
            APIcall($('#roomList').val(),showDate.findDay(5));
        }
        else if(showDate.getDay() == 2){
            APIcall($('#roomList').val(),showDate.findDay(4));
        }
        else if(showDate.getDay() == 3){
            APIcall($('#roomList').val(),showDate.findDay(3));
        }
        else if(showDate.getDay() == 4){
            APIcall($('#roomList').val(),showDate.findDay(2));
        }
        else if(showDate.getDay() == 5){
            APIcall($('#roomList').val(),showDate.findDay(1));
        }
        else if(showDate.getDay() == 6){
            APIcall($('#roomList').val(),showDate.findDay(0));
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
                    selectedDay = "sunday";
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
                    selectedDay = "monday";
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
                    selectedDay = "tuesday";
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
                    selectedDay = "wednesday";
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
                    selectedDay = "thursday";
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
                    selectedDay = "friday";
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
                    selectedDay = "saturday";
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

     function APIcall(roomId, scheduleDate){
        //Have to format into datetime for db: YYYY-MM-DDT00:00:00
        var dateParm = scheduleDate.getFullYear() + '-' + (scheduleDate.getMonth()+1) + '-' + scheduleDate.getDate() + 'T00:00:00';
        
        //alert(dateParm);
        if($('#' + 'roomChecked').is(":checked")){
            var url = `/api/Surgery/RoomSchedule?roomId=${roomId}&scheduleDate=${dateParm}`;
        }
        else{
            var url = `/api/Surgery/cases?scheduleDate=${dateParm}`;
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
                var ALastName = new Option(patientInfo.LastName).innerHTML;
                var AFirstName  = new Option(patientInfo.FirstName).innerHTML;
                var ATime = new Option(item.ScheduleTime).innerHTML;
                var ALocation = new Option(item.LocationID).innerHTML;
                var ARoom = new Option(item.RoomDescription).innerHTML;
                var AAge = calculateAge(new Option(patientInfo.BirthDate).innerHTML);
                var AGender = new Option(patientInfo.Gender).innerHTML;
                var AFlow = new Option(item.FlowStepDescription).innerHTML;
                var ABundle = new Option(item.BundleDescription).innerHTML;
                var ADescription = new Option(item.ProcedureDescription).innerHTML;
                var surgeryId = new Option(item.SurgeryID).innerHTML;


                $("#activeTable").append("<tr class='gradeX' style='background-color:lightgray;'><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ALastName + ", " + AFirstName + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ATime + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ALocation + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ARoom + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + AAge + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + AGender + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + AFlow + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ABundle + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ADescription + "</a></td><td> <a href='debrief.html?surgeryId=" + surgeryId + "' class='btn btn-warning' role='button'>DEBRIEF</a></td></tr>");

            }
            else if(item.SurgeryStatus == "O"){ 
                var OLastName = new Option(patientInfo.LastName).innerHTML;
                var OFirstName  = new Option(patientInfo.FirstName).innerHTML;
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
                var surgeryId = new Option(item.SurgeryID).innerHTML;

                $("#openTable").append("<tr class='clickable'><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + OLastName + ", " + OFirstName + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + OTime + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + OLocation + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ORoom + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + OAge + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + OGender + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + OPrefCard + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + OAlerts + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ODelays + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + OBundleDescription + "</a></td><td><a style='display: block; height: 100%; width: 100%; color: #000000; text-decoration: none;' href='/surgery.html?surgeryId=" + surgeryId + "'>" + ODescription + "</a></td>");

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
                console.log(selectedDay);
                if(selectedDay == "sunday"){
                    $("#sunday").click()
                }
                if(selectedDay == "monday"){
                    $("#monday").click()
                }
                if(selectedDay == "tuesday"){
                    $("#tuesday").click()
                }
                if(selectedDay == "wednesday"){
                    $("#wednesday").click()
                }
                if(selectedDay == "thursday"){
                    $("#thursday").click()
                }
                if(selectedDay == "friday"){
                    $("#friday").click()
                }
                if(selectedDay == "saturday"){
                    $("#saturday").click()
                }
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