/**
 * /search.html page.
 */
define(['jquery', 
        'handlebars', 
        'opflow/model/search',
        'opflow/model/surgery',
        'opflow/model/users',
        'opflow/model/room', 
        'opflow/model/specialty', 
        'moment',
        'datepicker',
        'text!opflow/view/search/app-content-header.html', 
        'text!opflow/view/search/list.html' ], 
    function($, hbr, search, surgery, users, room, specialty, moment, datepicker, template, listTemplate) {
    /**
     * Initialize the page.
     * @return void
     */
    var searchOption = ""; //This will be used to flag whichever search needs to be done
    var assignmentRowCount = 0; //Keep an updated count of how many rows are in the table for storage reasons
    var init = function() {

        //These fields are now dragged in from access_token
        // var providerId = 1;
        // var locationId = 1;

        
       

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);
        var context = { opflow: OpFlow };
        var compiledListTemplate = hbr.compile(listTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));
        $('#search-list-target').html(compiledListTemplate);

        $('.datepicker').datetimepicker({
            format: 'MM/DD/YYYY'
        });


        //hide endDate until needed
        $("#startDate").prop("disabled", true);
        $("#endDate").prop("disabled", true);
        $("#surgeonName").prop("disabled", true);
        getRoomList();
        getSpecialtyList();


        $('#updateTeam').click(function() {
            updateTeamAssignmentsButtonClicked(); 
        });


        $('#caseNumber').focusin(function (){
            searchOption = "searchUsingCaseNumber";
            $("#roomNumber").prop("disabled", true);
            $("#surgeonName").prop("disabled", true);
            $("#specialtyName").prop("disabled", true);
            $("#startDate").prop('disabled', true);
            $("#endDate").prop('disabled', true);
            $("#startDate").prop("disabled", true);
            $("#endDate").prop("disabled", true);
        });

        //if they click away, see if they emptied the caseNumber field, if they have, reenable everything
        $('#caseNumber').focusout(function (){
            if($("#caseNumber").val() == ''){
                searchOption = "";
                $("#roomNumber").prop("disabled", false);
                $("#surgeonName").prop("disabled", false);
                $("#specialtyName").prop("disabled", false);
                $("#startDate").prop('disabled', false);
                $("#endDate").prop('disabled', false);
            }

        });

        $('#roomNumber').focusin(function (){
            searchOption = "searchUsingRoomNumber";
            $("#startDate").prop("disabled", false);$("#startDate").prop("disabled", false);
            $("#endDate").prop("disabled", false);
            $("#surgeonName").prop("disabled", false);
            $("#caseNumber").prop("disabled", true);
            $("#surgeonName").prop("disabled", true);
            $("#specialtyName").prop("disabled", true);
            var now = new Date();
            var day = ("0" + now.getDate()).slice(-2);
            var month = ("0" + (now.getMonth() + 1)).slice(-2);
            var today = now.getFullYear()+"-"+(month)+"-"+(day) ;

            $('#startDate').val(today);
            $('#endDate').val(today);
        });

        $('#roomNumber').focusout(function (){
            //if RoomNumber is set to blank (or first element), reenable
            if($("select[id='roomNumber']")[0].selectedIndex == 0){
                searchOption = "";
                $("#caseNumber").prop("disabled", false);
                $("#surgeonName").prop("disabled", false);
                $("#specialtyName").prop("disabled", false);
                $("input[id='startDate']").val("");
                $("input[id='endDate']").val("");
            }
        });

        $("#specialtyName").change(function () {
            $("#surgeonName").prop("disabled", false);
            getSurgeonList($('#specialtyName').val());
        });

        $('#searchButton').click(function() {
            $('#assignmentTable tbody').empty();
            $('#assignmentTable tbody').append('<tr><td><select class="form-control" style="width:100%" id="role0"><option value="1">Surgeon</option><option value="2">Circulator</option><option value="3">Surgical Tech</option><option value="4">CRNA</option><option value="5">PA</option><option value="7">Front Desk</option><option value="8">Scheduler</option><option value="9">Administration</option><option value="10">Representative</option><option value="11">Anesthesiologist</option></select></td><td><select class="form-control select2Theme" style="width:100%" id="name0"></select></td><td><label class="switch switch-sm"><input name="update0" id="update0" type="checkbox"><span></span></label></td><td><label class="switch switch-sm"><input name="delete0" id="delete0" type="checkbox"><span></span></label></td><td></td></tr>');
            assignmentRowCount = 0;
            if(searchOption == "searchUsingCaseNumber"){
                var caseNumber = $('#caseNumber').val();
                APIcall(caseNumber , null, null, null, null);
            }
            else if(searchOption == "searchUsingRoomNumber"){
                var startDateParm = $('#startDate').val();
                var endDateParm = $('#endDate').val();
                APIcall(null, null, $('#roomNumber').val(), startDateParm, endDateParm);
            }
            else if(searchOption == "searchUsingSurgeonName"){
                var startDateParm = $('#startDate').val();
                var endDateParm = $('#endDate').val();
                APIcall(null,$('#surgeonName').val(),null, startDateParm, endDateParm);
            }
        });

        $('#clearButton').click(function() {
            $('.content-app-heading-table input').val('');
            $('.content-app-heading-table select').val('');
            $('select').prop('disabled', false);
            $('input').prop('disabled', false);
        });

        $('#surgeonName').focusin(function (){
            searchOption = "searchUsingSurgeonName";
            $("#startDate").prop("disabled", false);
            $("#endDate").prop("disabled", false);
            $("#caseNumber").prop("disabled", true);
            $("#roomNumber").prop("disabled", true);
            var now = new Date();
            var day = ("0" + now.getDate()).slice(-2);
            var month = ("0" + (now.getMonth() + 1)).slice(-2);
            var today = now.getFullYear()+"-"+(month)+"-"+(day) ;

            $('#startDate').val(today);
            $('#endDate').val(today);
        
        });

        $('#surgeonName').focusout(function (){
            //if surgeonName is set to blank (or first element), reenable
            if($("select[id='surgeonName']")[0].selectedIndex == 0){
                searchOption = "";
                $("#caseNumber").prop("disabled", false);
                $("#roomNumber").prop("disabled", false);
                $("input[id='startDate']").val("");
                $("input[id='endDate']").val("");
            }
        });

        $('#select-all').click(function(event) {   
            if(this.checked) {
                // Iterate each checkbox
                $(':checkbox').each(function() {
                    this.checked = true;
                    //Keep the bottom checkboxes unchecked until the surgeries are found
                    $('#updatePA').prop('checked', false);
                    $('#updateCRNA').prop('checked', false);
                    $('#updateREP').prop('checked', false);                        
                });
            }
            else { // Iterate each checkbox 
                $(":checkbox").each(function() { 
                    this.checked = false; 
                }); 
            }
        });

        $( "#assignmentTable" ).on("change", "select:not(.select2theme)", function() {
            var location = $(this).attr('id');
            var val = $(this).val();
            var associatedElement = $(this).attr('id').split("role");
            document.getElementById("name" + associatedElement[1]).options.length = 0;
            getTeamAssignmentList($(this).val());
          });
        


        //Prevent Having "Update" and "Delete" checked at the same time 
        $( "#assignmentTable" ).on("change", "tr td input:checkbox", function() {
            $('#assignmentTable > tbody > tr').each(function (i, item) {
                $('#update' + i).click(function() {
                    if(this.checked){
                        $('#delete' + i).prop('checked', false); 
                    }
                });
                $('#delete' + i).click(function() {
                    if(this.checked){
                        $('#update' + i).prop('checked', false); 
                    }
                });
            });
        });

        $('#addNewRow').on('click', function() {
            assignmentRowCount++;
            $('#assignmentTable').append('<tr><td><select class="form-control" style="width:100%" id="role'+ (assignmentRowCount) +'"><option value="1">Surgeon</option><option value="2">Circulator</option><option value="3">Surgical Tech</option><option value="4">CRNA</option><option value="5">PA</option><option value="7">Front Desk</option><option value="8">Scheduler</option><option value="9">Administration</option><option value="10">Representative</option><option value="11">Anesthesiologist</option></select></td><td><select class="form-control select2Theme" style="width:100%" id="name' + (assignmentRowCount) +'"></select></td><td><label class="switch switch-sm"><input name="update' + (assignmentRowCount) +'" id="update' + (assignmentRowCount) +'" type="checkbox"><span></span></label></td><td><label class="switch switch-sm"><input name="delete' + (assignmentRowCount) +'" id="delete' + (assignmentRowCount) +'" type="checkbox"><span></span></label></td><td></td></tr>');
        });

        

    };

    function APIcall(caseNumber, surgeonUser, roomId, startDate, endDate){ //Toss in all parameters and only grab the necessary ones
        //URL for searchCaseNumberAPIcall(caseNumber){
        if(searchOption == "searchUsingCaseNumber"){
            surgery.searchCases(
                caseNumber,
                null,
                null,
                null,
                null,
                null,
                function(data){
                    PopulateListFromAPI(data);
                }
            );
        }

        else if(searchOption == "searchUsingRoomNumber"){
            surgery.searchCases(
                null,
                null,
                null,
                roomId,
                null,
                null,
                null,
                startDate,
                endDate,
                function(data){
                    PopulateListFromAPI(data);
                }
            );
        }
        else if(searchOption == "searchUsingSurgeonName"){
            surgery.searchCases(
                null,
                surgeonUser,
                null,
                null,
                null,
                null,
                null,
                startDate,
                endDate,
                function(data){
                    PopulateListFromAPI(data);
                }
            );
        }
        else{
            alert("Please Enter a Case Number, Room Number or Surgeon");
        }
    }

    function getSurgeonList(specialtyId){
        specialty.getSurgeonBySpecialty(
            specialtyId,
            function(data){
                PopulateSurgeonDropDown(data);
            }
        );
    }

   function getSpecialtyList(){
       specialty.get(
           function(data){
                PopulateSpecialtyDropDown(data);
           }
       );
    }

   function getRoomList(){
        room.get(
            null, null, function(data){
                PopulateRoomDropDown(data);
            }
        );
    }

    function getTeamAssignmentList(role){
        users.searchUsers(
            null, //nameSearchText 
            role, //roleID
            function (data) {       //Success callback
                PopulateMembers(data);
            }
        );
    }

    function PopulateListFromAPI(data) {
        console.log(data);
        $(":checkbox").each(function() { 
            this.checked = false; 
        });
        $("#listBody td").remove(); 
        $.each(data, function (i, item) {
            surgery.get(
                item.SurgeryID, 
                function(data){
                    var team = "";
                    var surgeryInfo = data;
                    var patientFName = new Option(surgeryInfo.Patient.FirstName).innerHTML;
                    var patientLName = new Option(surgeryInfo.Patient.LastName).innerHTML;
                    var surgeonFName = new Option(surgeryInfo.SurgeonFirstName).innerHTML;
                    var surgeonLName = new Option(surgeryInfo.SurgeonLastName).innerHTML;
                    var cardId = new Option(item.CardID).innerHTML;
                    var bundle = new Option(item.BundleDescription).innerHTML;
                    var dateOfCard = new Option(item.ScheduleDate).innerHTML;
                    var timeOfCard = new Option(item.ScheduleTime).innerHTML;
                    var roomDesc = new Option(item.RoomDescription).innerHTML;
                    var dateOfCardSubstring = dateOfCard.substring(0, 10);
                    $.each(item.SurgeryUsers, function (i, userData) {
                        console.log(userData.RoleID);
                        if(userData.RoleID == "1"){
                            roleName = "Surgeon";
                        }
                        else if(userData.RoleID == "2"){
                            roleName = "Circulator";
                        }
                        else if(userData.RoleID == "3"){
                            roleName = "Surgical Tech";
                        }
                        else if(userData.RoleID == "4"){
                            roleName = "CRNA";
                        }
                        else if(userData.RoleID == "5"){
                            roleName = "PA";
                        }
                        else if(userData.RoleID == "7"){
                            roleName = "Front Desk";
                        }
                        else if(userData.RoleID == "8"){
                            roleName = "Scheduler";
                        }
                        else if(userData.RoleID == "9"){
                            roleName = "Administration";
                        }
                        else if(userData.RoleID == "10"){
                            roleName = "Vendor Rep";
                        }
                        else if(userData.RoleID == "11"){
                            roleName = "Anesthesiologist";
                        }
                        else{
                            roleName = "";
                        }
                        team += (roleName + ": " + userData.LastName + "<br>");
                    });
                    $('#listBody').append($('<tr><td><a style="color: #000000; text-decoration: none;" href="/surgery.html?surgeryId=' + item.SurgeryID + '"><div class="row"><div class="col col-1 col-lg-1">' + cardId + '</div><div class="col col-1 col-lg-1">' + surgeonLName + '</div><div class="col col-1 col-lg-1">' + bundle + '</div><div class="col col-1 col-lg-1">' + patientLName + ', ' + patientFName + '</div><div class="col col-2 col-lg-2">' + dateOfCardSubstring + ' @ ' + timeOfCard + '</div><div class="col col-2 col-lg-2">' + roomDesc + '</div><div class="col col-1 col-lg-1">' + team + '</div><div class="col col-2 col-lg-2"><label class="switch switch-sm"><input type="checkbox" name="surgeryCheckbox" id="' + item.SurgeryID + '"><span></span></label></div></div></a></td></tr>'));
                }
            );
        });
    }

    function PopulateSpecialtyDropDown(data) {
        $('#specialtyName').empty();
        $('#specialtyName').append($('<option value=""></option'));
        $.each(data, function (i, item) {
            $('#specialtyName').append($('<option>', { 
                value: item.SpecialtyID,
                text : item.SpecialtyDescription
            }));
        });
    }

    function PopulateMembers(data) {
        $('#assignmentTable > tbody > tr').each(function (i, item) {
            $.each(data, function (j, nameItem) {
                if(nameItem.RoleID == $('#role' + i).val()){
                    $('#name' + i).append($('<option>', { 
                        value: nameItem.UserID,
                        text : nameItem.LastName
                    }));
                }
            });
        })
    }

    function PopulateRoomDropDown(data) {
        $('#roomNumber').empty();
        $('#roomNumber').append($('<option value=""></option'));
        $.each(data, function (i, item) {
            $('#roomNumber').append($('<option>', { 
                value: item.RoomID,
                text : item.RoomDescription  
            }));
        });
    }

    function PopulateSurgeonDropDown(data) {
        $('#surgeonName').empty();
        $('#surgeonName').append($('<option value=""></option'));
        $.each(data, function (i, item) {
            $('#surgeonName').append($('<option>', { 
                value: item.UserID,
                text : item.LastName  
            }));
        });
    }

    function updateTeamAssignmentsButtonClicked() {

        $('#assignmentTable > tbody > tr').each(function (i, item) {
            if($('#update' + i).is(":checked")){
                $("input:checkbox[name^='surgeryCheckbox']:checked").each( function () {
                    var id = $(this).attr("id");
                    surgery.updateTeamAssignments(
                        id, //surgeryId
                        $('#name' + i).val(), //userID
                        true, //Set active to true
                        function () {       //Success callback
                            alert("Successfully added member");
                        }
                    );
                });
            }
            else if($('#delete' + i).is(":checked")){
                $("input:checkbox[name^='surgeryCheckbox']:checked").each( function () {
                    var id = $(this).attr("id");
                    surgery.updateTeamAssignments(
                        id, //surgeryId
                        $('#name' + i).val(), //userID
                        false, //set active to false
                        function () {       //Success callback
                            alert("Successfully removed member");
                        }
                    );
                });
            }
        });

    }


    // Initialize the page.
    init();

    // Public API
    return {};
});