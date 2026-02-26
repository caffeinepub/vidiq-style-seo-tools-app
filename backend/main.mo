import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import List "mo:core/List";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Nat32 "mo:core/Nat32";

actor {
  type Keyword = {
    term : Text;
    searchVolume : Nat;
    competitionScore : Nat;
  };

  type CompetitorChannel = {
    name : Text;
    url : Text;
  };

  var trendingTopics = List.empty<(Text, Int)>();
  var keywords = List.empty<Keyword>();
  var competitorChannels = List.empty<CompetitorChannel>();

  module Keyword {
    public func compareBySearchVolume(k1 : Keyword, k2 : Keyword) : Order.Order {
      Nat.compare(k2.searchVolume, k1.searchVolume);
    };
  };

  public query ({ caller }) func calculateSeoScore(title : Text, description : Text, tags : [Text], focusKeyword : Text) : async Nat {
    let titleLength = title.size();
    let descLength = description.size();
    let tagCount = tags.size();
    let keywordDensity = if (description.contains(#text(focusKeyword))) { 5 } else { 0 };

    var score = 0;
    score += keywordDensity * 5;
    score += tagCount * 2;
    score += (titleLength + descLength) / 50;

    if (score > 100) { Runtime.trap("Score out of range") };
    score;
  };

  public shared ({ caller }) func saveKeyword(term : Text, searchVolume : Nat, competitionScore : Nat) : async () {
    let newKeyword = {
      term;
      searchVolume;
      competitionScore;
    };
    keywords.add(newKeyword);
  };

  public query ({ caller }) func getAllKeywords() : async [Keyword] {
    let keywordsArray = keywords.toArray();
    keywordsArray.sort(Keyword.compareBySearchVolume);
  };

  public shared ({ caller }) func addCompetitorChannel(name : Text, url : Text) : async () {
    let newChannel = {
      name;
      url;
    };
    competitorChannels.add(newChannel);
  };

  public query ({ caller }) func getAllCompetitorChannels() : async [CompetitorChannel] {
    competitorChannels.toArray();
  };

  public shared ({ caller }) func removeCompetitorChannel(name : Text) : async () {
    competitorChannels := competitorChannels.filter(
      func(channel) {
        channel.name != name;
      }
    );
  };

  public shared ({ caller }) func addTrendingTopic(topic : Text, trendScore : Int) : async () {
    let topicExists = trendingTopics.find(func((existingTopic, _)) { Text.equal(existingTopic, topic) });

    switch (topicExists) {
      case (?_) { Runtime.trap("Topic already exists") };
      case (null) {
        trendingTopics.add((topic, trendScore));
      };
    };
  };

  public query ({ caller }) func getTrendingTopics() : async [(Text, Int)] {
    trendingTopics.toArray();
  };

  public query ({ caller }) func getTimestamp() : async Time.Time {
    Time.now();
  };
};
