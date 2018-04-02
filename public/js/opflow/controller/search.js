/**
 * /search.html page.
 */
define(['jquery', 
        'handlebars', 
        'opflow/model/search',
        'opflow/model/surgery', 
        'text!opflow/view/search/app-content-header.html', 
        'text!opflow/view/search/list.html' ], 
    function($, hbr, search, surgery, template, listTemplate) {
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


        //hide endDate until needed
        $('#endDate').hide();
        $('#endDateLabel').hide();
        $("#surgeonName").prop("disabled", true);
        getRoomList(1);
        getSpecialtyList(1,1);


        //Get CRNA
        getTeamAssignmentList(4);
        //Get PA
        getTeamAssignmentList(5);
        //Get REP
        getTeamAssignmentList(10);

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
            $('#endDate').hide();
            $('#endDateLabel').hide();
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
            $('#endDate').show();
            $('#endDateLabel').show();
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
            //console.log(caseNumber);
            //alert(searchOption);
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
            $('input').val('');
            $('select').val('');

            $('select').prop('disabled', false);
            $('input').prop('disabled', false);
        });

        $('#surgeonName').focusin(function (){
            searchOption = "searchUsingSurgeonName";
            $('#endDate').show();
            $('#endDateLabel').show();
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
            $('#assignmentTable > tbody > tr').each(function (i, item) {
                $('#role' + i).on("change", function(){
                    var empty = i;
                    getTeamAssignmentList($("#role" + i).val(), empty);
                });
            });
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
        // $('#updateCRNA').click(function() {
        //     if(this.checked){
        //         $('#deleteCRNA').prop('checked', false); 
        //     }
        // });
        // $('#deleteCRNA').click(function() {
        //     if(this.checked){
        //         $('#updateCRNA').prop('checked', false); 
        //     }
        // });
        // $('#updateREP').click(function() {
        //     if(this.checked){
        //         $('#deleteREP').prop('checked', false); 
        //     }
        // });
        // $('#deleteREP').click(function() {
        //     if(this.checked){
        //         $('#updateREP').prop('checked', false); 
        //     }
        // });

        $('#addNewRow').on('click', function() {
            assignmentRowCount++;
            $('#assignmentTable').append(
            `<tr>
                <td>
                        <select class="form-control" style="width:100%" id="role`+ (assignmentRowCount) +`">
                            <option value="1">Surgeon</option>
                            <option value="2">Circulator</option>
                            <option value="3">Scrub Tech</option>
                            <option value="4">CRNA</option>
                            <option value="5">PA</option>
                            <option value="7">Front Desk</option>
                            <option value="8">Scheduler</option>
                            <option value="9">Administration</option>
                            <option value="10">Representative</option>
                            <option value="11">Anesthesiologist</option>
                            </select>
                    </td>
                <td>
                    <select class="form-control select2Theme" style="width:100%" id="name`+ (assignmentRowCount) +`">
                        
                    </select>

                </td>
                <td>
                    <label class="switch switch-sm">
                        <input name="update` + (assignmentRowCount) +`" id="update` + (assignmentRowCount) +`" type="checkbox">
                        <span></span>
                    </label>
                </td>
                <td>
                    <label class="switch switch-sm">
                        <input name="delete` + (assignmentRowCount) +`" id="delete` + (assignmentRowCount) +`" type="checkbox">
                        <span></span>
                    </label>
                </td>
                <td></td>
            </tr>`
        );
        });

        

    };

    function APIcall(caseNumber, surgeonUser, roomId, startDate, endDate){ //Toss in all parameters and only grab the necessary ones
        //URL for searchCaseNumberAPIcall(caseNumber){
        if(searchOption == "searchUsingCaseNumber"){
            var url = `/api/Surgery/searchCases?caseNbr=${caseNumber}`;
        }
        //URL for searchRoomNumberAPIcall(roomId, startDate, endDate){
        else if(searchOption == "searchUsingRoomNumber"){
            var url = `/api/Surgery/searchCases?roomId=${roomId}&begDate=${startDate}&endDate=${endDate}`;
        }
        //URL for searchSurgeonNameAPIcall(surgeonUser, startDate, endDate){
        else if(searchOption == "searchUsingSurgeonName"){
            var url = `/api/Surgery/searchCases?surgeonUserId=${surgeonUser}&begDate=${startDate}&endDate=${endDate}`;
        }
        else{
            alert("Please Enter a Case Number, Room Number or Surgeon");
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
                PopulateListFromAPI(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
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

   function getSurgeonList(specialtyId){
    var url = `/api/Surgeon?specialtyId=${specialtyId}`;

    $.ajax
    ({
        url : 'https://opflowservice.azurewebsites.net' + url,
        type : 'GET',
        dataType : 'json',
        headers: {
            "Authorization": "Bearer " + localStorage.access_token
        },
        success : function(data) {
            PopulateSurgeonDropDown(data);
           
        },
        error: function (xhr, ajaxOptions, thrownError) {
            var errMsg = '';
            var textReponse = JSON.parse(xhr.responseText);
            var textReponseText = textReponse.Message;
            errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
       
        }
    });
    }

   function getSpecialtyList(providerId, locationId){
        var url = `/api/Specialty`;

        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                PopulateSpecialtyDropDown(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
        
            }
        });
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

    function getTeamAssignmentList(role, empty){
        //alert(locationId);
        //First we have to do another API call to get the patientInfo.
        var url = `/api/User/SearchUsers?roleId=${role}`;
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                $('#name' + empty).empty();
                PopulateMembers(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }

    function  getInfoFromSurgeryID(surgeryId){
        //First we have to do another API call to get the patientInfo.
        var url = `/api/Surgery?surgeryId=${surgeryId}`;
        var result;
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            async: false,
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

    function PopulateListFromAPI(data) {
        console.log(data);
        $(":checkbox").each(function() { 
            this.checked = false; 
        });
        $("#listBody td").remove(); 
        $.each(data, function (i, item) {
            console.log()
            var surgeryInfo =  getInfoFromSurgeryID(item.SurgeryID);
            var patientFName = new Option(surgeryInfo.Patient.FirstName).innerHTML;
            var patientLName = new Option(surgeryInfo.Patient.LastName).innerHTML;
            var surgeonFName = new Option(surgeryInfo.SurgeonFirstName).innerHTML;
            var surgeonLName = new Option(surgeryInfo.SurgeonLastName).innerHTML;
            var cardId = new Option(item.CardID).innerHTML;
            var bundle = new Option(item.BundleDescription).innerHTML;
            var dateOfCard = new Option(item.ScheduleDate).innerHTML;
            var timeOfCard = new Option(item.ScheduleTime).innerHTML;
            var roomDesc = new Option(item.RoomDescription).innerHTML;
            var teamPA = new Option(item.RoleID5Name).innerHTML;
            var teamCRNA = new Option(item.RoleID4Name).innerHTML;
            var teamREP = new Option(item.RoleID7Name).innerHTML;
            var surgeryId = new Option(item.SurgeryID).innerHTML;

            var dateOfCardSubstring = dateOfCard.substring(0, 10);


            $('#listBody').append($('<tr><td><a style="color: #000000; text-decoration: none;" href="/surgery.html?surgeryId=' + surgeryId + '"><div class="row"><div class="col col-1 col-lg-1">' + cardId + '</div><div class="col col-1 col-lg-1">' + surgeonLName + '</div><div class="col col-1 col-lg-1">' + bundle + '</div><div class="col col-1 col-lg-1">' + patientLName + ', ' + patientFName + '</div><div class="col col-2 col-lg-2">' + dateOfCardSubstring + ' @ ' + timeOfCard + '</div><div class="col col-2 col-lg-2">' + roomDesc + '</div><div class="col col-1 col-lg-1">PA:' + teamPA + ',\nCRNA:' + teamCRNA + ',\nREP:' + teamREP + '</div><div class="col col-2 col-lg-2"><label class="switch switch-sm"><input type="checkbox" name="surgeryCheckbox" id="' + surgeryId + '"><span></span></label></div></div></a></td></tr>'));
    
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
                        1, //Set active to true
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
                        0, //set active to false
                        function () {       //Success callback
                            alert("Successfully removed member");
                        }
                    );
                });
            }
            else{
                alert("Please select at least one team member to assign")
            }
        });
        // else if($('#updateCRNA').is(":checked")){
        //     $("input:checkbox[name^='surgeryCheckbox']:checked").each( function () {
        //         var id = $(this).attr("id");
        //         surgery.updateTeamAssignments(
        //             id, //surgeryId
        //             $('#crna').val(), //userID
        //             1,
        //             function () {       //Success callback
        //                 alert("Successfully added member");
        //             }
        //         );
        //     });
        // }
        // else if($('#updateREP').is(":checked")){
        //     $("input:checkbox[name^='surgeryCheckbox']:checked").each( function () {
        //         var id = $(this).attr("id");
        //         surgery.updateTeamAssignments(
        //             id, //surgeryId
        //             $('#rep').val(), //userID
        //             1,
        //             function () {       //Success callback
        //                 alert("Successfully added member");
        //             }
        //         );
        //     });
        // }
        // else if($('#deletePA').is(":checked")){
        //     $("input:checkbox[name^='surgeryCheckbox']:checked").each( function () {
        //         var id = $(this).attr("id");
        //         surgery.updateTeamAssignments(
        //             id, //surgeryId
        //             $('#pa').val(), //userID
        //             0, //set active to false
        //             function () {       //Success callback
        //                 alert("Successfully removed member");
        //             }
        //         );
        //     });
        // }
        // else if($('#deleteREP').is(":checked")){
        //     $("input:checkbox[name^='surgeryCheckbox']:checked").each( function () {
        //         var id = $(this).attr("id");
        //         surgery.updateTeamAssignments(
        //             id, //surgeryId
        //             $('#rep').val(), //userID
        //             0, //set active to false
        //             function () {       //Success callback
        //                 alert("Successfully removed member");
        //             }
        //         );
        //     });
        // }
        

    }


    // Initialize the page.
    init();

    // Public API
    return {};
});