/**
 * /search.html page.
 */
define(['jquery', 'handlebars', 'opflow/model/search', 'text!opflow/view/search/app-content-header.html', 'text!opflow/view/search/list.html' ], function($, hbr, cards, template, listTemplate) {
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        var providerId = 1;
        var locationId = 1;
        var caseNumber;
       

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);
        var compiledListTemplate = hbr.compile(listTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
        $('#search-list-target').html(compiledListTemplate);

        $('#searchButton').click(function() {
            //console.log(caseNumber);
            caseNumber = $('#caseNumber').val();
            searchCaseNumberAPIcall(providerId, locationId, caseNumber);
        });

    };

    function searchCaseNumberAPIcall(providerId, locationId, caseNumber){
        var url = `/api/Surgery/searchCaseNbr?caseNbr=${caseNumber}&providerId=${providerId}&locationId=${locationId}`;
    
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
                PopulateListFromCaseNumber(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }

    function PopulateListFromCaseNumber(data) {
            $('#listBody').append($('<tr><td><div class="row"><div class="col col-3 col-lg-3">' + data[0].CardID + ' ' + data[0].RoleID1Name + ' ' + data[0].BundleDescription + '</div><div class="col col-1 col-lg-1">' + data[0].RoleID2Name + '</div><div class="col col-2 col-lg-2">' + data[0].ScheduleDate + ' ' + data[0].ScheduleTime + '</div><div class="col col-2 col-lg-2">' + data[0].RoomDescription + '</div><div class="col col-1 col-lg-1">' + data[0].RoleID3Name + '\n' + data[0].RoleID4Name + '\n' + data[0].RoleID5Name + '</div><div class="col col-2 col-lg-2"><label class="switch switch-sm"><input checked="" type="checkbox"><span></span></label></div></div></td></tr>'));
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});