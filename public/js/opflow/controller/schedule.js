/**
 * /schedule.html page.
 */
define(['jquery', 'opflow/model/schedule', 'handlebars', 'text!opflow/view/schedule/app-content-header.html'], function($, schedule, hbr, template) {

    //will be used to trace the date along
    var showDate = new Date();
    var dateRecord;
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        console.log("hi");
        
        //PopulateDataTable();
        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);

        //Using showDate, we check the day of the week, and populate the calendar on initilization
        showDate.loadDates();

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
    });

    $('#monday').click(function() {
        $('#sunday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');
    });

    $('#tuesday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');
    });

    $('#wednesday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');
    });

    $('#thursday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#friday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');
    });

    $('#friday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#saturday').css('background', 'white');
        $(this).css('background', 'yellow');
    });

    $('#saturday').click(function() {
        $('#sunday').css('background', 'white');
        $('#monday').css('background', 'white');
        $('#tuesday').css('background', 'white');
        $('#wednesday').css('background', 'white');
        $('#thursday').css('background', 'white');
        $('#friday').css('background', 'white');
        $(this).css('background', 'yellow');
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

      Date.prototype.loadDates = function(){
        var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
        $('#month').html(months[this.getMonth()]);
        $('#year').html(this.getFullYear());
        switch (this.getDay()) {
            case 0:
                $('#sundayDay').html(showDate.addDays(0)); //could also be $('#sundayDay').html(showDate.getDate());
                $('#mondayDay').html(showDate.addDays(1)); 
                $('#tuesdayDay').html(showDate.addDays(2)); 
                $('#wednesdayDay').html(showDate.addDays(3)); 
                $('#thursdayDay').html(showDate.addDays(4)); 
                $('#fridayDay').html(showDate.addDays(5)); 
                $('#saturdayDay').html(showDate.addDays(6));
                break;
            case 1:
                $('#sundayDay').html(showDate.addDays(-1));
                $('#mondayDay').html(showDate.addDays(0)); //could also be $('#mondayDay').html(showDate.getDate());
                $('#tuesdayDay').html(showDate.addDays(1)); 
                $('#wednesdayDay').html(showDate.addDays(2)); 
                $('#thursdayDay').html(showDate.addDays(3)); 
                $('#fridayDay').html(showDate.addDays(4)); 
                $('#saturdayDay').html(showDate.addDays(5));
                break;
            case 2:
                $('#sundayDay').html(showDate.addDays(-2));
                $('#mondayDay').html(showDate.addDays(-1));
                $('#tuesdayDay').html(showDate.addDays(0)); //could also be $('#tuesdayDay').html(showDate.getDate());
                $('#wednesdayDay').html(showDate.addDays(1)); 
                $('#thursdayDay').html(showDate.addDays(2)); 
                $('#fridayDay').html(showDate.addDays(3)); 
                $('#saturdayDay').html(showDate.addDays(4));
                break;
            case 3:
                $('#sundayDay').html(showDate.addDays(-3));
                $('#mondayDay').html(showDate.addDays(-2));
                $('#tuesdayDay').html(showDate.addDays(-1));
                $('#wednesdayDay').html(showDate.addDays(0)); //could also be $('#wednesdayDay').html(showDate.getDate());
                $('#thursdayDay').html(showDate.addDays(1)); 
                $('#fridayDay').html(showDate.addDays(2)); 
                $('#saturdayDay').html(showDate.addDays(3));
                break;
            case 4:
                $('#sundayDay').html(showDate.addDays(-4));
                $('#mondayDay').html(showDate.addDays(-3));
                $('#tuesdayDay').html(showDate.addDays(-2));
                $('#wednesdayDay').html(showDate.addDays(-1));
                $('#thursdayDay').html(showDate.addDays(0)); //could also be $('#thursdayDay').html(showDate.getDate());
                $('#fridayDay').html(showDate.addDays(1)); 
                $('#saturdayDay').html(showDate.addDays(2)); 
                break;
            case 5:
                $('#sundayDay').html(showDate.addDays(-5));
                $('#mondayDay').html(showDate.addDays(-4));
                $('#tuesdayDay').html(showDate.addDays(-3));
                $('#wednesdayDay').html(showDate.addDays(-2));
                $('#thursdayDay').html(showDate.addDays(-1));
                $('#fridayDay').html(showDate.addDays(0)); //could also be $('#fridayDay').html(showDate.getDate());
                $('#saturdayDay').html(showDate.addDays(1));
                break;
            case 6:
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

    // Initialize the page.
    init();

    // Public API
    return {};
});